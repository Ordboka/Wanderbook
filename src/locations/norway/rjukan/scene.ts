import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { fire, reindeer } from '../shared'
import place from './location'

// The valley runs from west to east, and we look up it from the lake at its eastern end. So west is -z here, north is
// +x, and `north: 90` tells the compass. On the right, the sunny north side with the mirrors and Krossobanen; on the
// left the south side: the factory, Vemork far up the valley, and Gaustatoppen south-east of the town.
type V = T.Vector3
const v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const R = 16

const GX = -9.6, GZ = 6.6, VX = -2.9, VZ = -9.7, FACING = 0.6
/** Beside Vemork: `u` along its front, `v` out towards the gorge. The front looks north-east, across the river. */
const vm = (u: number, v: number): [x: number, z: number] => [VX + u * Math.cos(FACING) + v * Math.sin(FACING), VZ - u * Math.sin(FACING) + v * Math.cos(FACING)]
const footR = (z: number) => lerp(1.9, 6, part(z, -12, 8)), footL = (z: number) => lerp(-1.6, -7.2, part(z, -12, 6))
/** The shape of the whole valley, as one height function. */
function shape(x: number, z: number) {
  const bump = Math.sin(x * 2.1 + z * 1.3) * 0.5 + Math.sin(x * 0.9 - z * 2.3) * 0.5
  const right = (1 - ramp(z, 4.4, 8.4)) * 5.5 * ramp(x - footR(z), -0.4, 4)
  const left = lerp(4.4, 1.6, part(z, -8, 4)) * (1 - ramp(z, 3, 8)) * ramp(footL(z) - x, -0.3, 3.4)
  const u = x - GX, w = z - GZ, a = 0.55, p = Math.abs(u * Math.cos(a) + w * Math.sin(a)), q = Math.abs(w * Math.cos(a) - u * Math.sin(a))
  const d = 0.6 * Math.max(p, q) + 0.4 * Math.hypot(p, q), peak = 9.4 * Math.max(0, 1 - d / 5.8) ** 1.25
  const back = lerp(4.1, 6, part(-x, 0, 4)) * ramp(-z, 11.4, 12.9)
  // Vemork: the mountain behind it, and the shelf that it stands on.
  const e = (x - VX) * Math.cos(FACING) - (z - VZ) * Math.sin(FACING), f = (x - VX) * Math.sin(FACING) + (z - VZ) * Math.cos(FACING)
  const behind = 6 * ramp(-f, 1.1, 2.7) * (1 - ramp(e, 1.4, 3))
  let h = Math.max(right, left, peak, back, behind)
  h += bump * 0.22 * part(h, 0.8, 3)
  const k = 1 - ramp(Math.max(Math.abs(e) / 2.1, Math.abs(f) / 1.25), 0.85, 1.25)
  return Math.max(0, lerp(h, 1.7, k))
}
const RINGS = 58, SEG = 156
/** A corner of the ground's mesh. */
const corner = (i: number, j: number) => { const a = (j / SEG) * TAU, r = (Math.min(i, RINGS) / RINGS) * (R - 0.02), x = Math.cos(a) * r, z = Math.sin(a) * r; return v3(x, i > RINGS ? -0.1 : shape(x, z), z) }
/** How high the ground is, as it is drawn: the mesh cuts the corners of `shape`, and things have to stand on what we see. */
function up(x: number, z: number) {
  const i = Math.min(RINGS - 1, Math.floor((Math.hypot(x, z) / (R - 0.02)) * RINGS)), j = Math.floor(((Math.atan2(z, x) / TAU + 1) % 1) * SEG)
  const b = corner(i, j + 1), c = corner(i + 1, j), side = (p: V, q: V, u: number, w: number) => (q.x - p.x) * (w - p.z) - (q.z - p.z) * (u - p.x)
  const near = corner(i, j), far = corner(i + 1, j + 1), a = i && side(b, c, x, z) * side(b, c, near.x, near.z) > 0 ? near : far
  const all = side(b, c, a.x, a.z), ka = side(b, c, x, z) / all, kb = side(c, a, x, z) / all
  return Math.max(0, a.y * ka + b.y * kb + c.y * (1 - ka - kb))
}
const on = (x: number, z: number, dy = 0) => v3(x, up(x, z) + dy, z)

export default defineScene(place, {
  north: 90,
  view: { yaw: -3, pitch: 30, distance: 49, target: [-1.6, 3, 1], portrait: { yaw: -6, pitch: 36, distance: 50, target: [0, 3.4, 0] } },
  sky: { day: ['#6fa6d3', '#fbe6c6'], night: ['#080d28', '#28406b'] },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    const snow = '#e9f0f7', steel = '#4a5364'
    /** Moves the point the camera looks at from stop to stop. The last stop is the first one again: after a show the camera stays, and nothing may jump. */
    const pan = (o: T.Object3D, t: number, stops: [at: number, x: number, y: number, z: number][]) => { const i = stops.findIndex(([at]) => at > t), [b, ...q] = stops[i < 0 ? stops.length - 1 : i], [a, ...p] = stops[i < 1 ? (i < 0 ? stops.length - 1 : 0) : i - 1], k = ramp(t, a, Math.max(b, a + 0.01)); o.position.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)) }
    kit.island(root, { r: R, top: '#c9d8ea', soil: '#6d7382', rock: '#5c6272' })

    // ---------- the valley: cold and blue below, warm and gold above ----------
    {
      const pos: number[] = [], col: number[] = [], rings = RINGS, seg = SEG, at = corner, c = new T.Color()
      const n = new T.Vector3(), e = new T.Vector3()
      for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) {
        const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]
        for (const t of [[0, 1, 2], [1, 3, 2]]) {
          const [A, B, C] = t.map((k) => q[k]), y = (A.y + B.y + C.y) / 3
          if (Math.max(A.y, B.y, C.y) < 0.01) continue
          n.subVectors(B, A).cross(e.subVectors(C, A)); if (n.lengthSq() < 1e-9) continue
          const flat = n.normalize().y, sun = ramp(y + 0.5 * dice(i, j), 2.9, 4.2)
          const rock = flat < (y > 6 ? 0.5 : 0.6) || (flat < 0.74 && Math.sin(A.x * 3.1 + A.z * 1.7) + Math.sin(A.z * 2.9 - A.y * 2.3) > 0.9)
          c.set(i === rings ? '#7b8193' : rock ? '#75849f' : '#b4c8e2').lerp(new T.Color(i === rings ? '#8d8a92' : rock ? '#aba3a3' : '#fffaf2'), sun).multiplyScalar(0.95 + 0.1 * dice(j, i))
          for (const v of [A, B, C]) { pos.push(...v.toArray()); col.push(c.r, c.g, c.b) }
        }
      }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    // The river Måna, and the lake Tinnsjø.
    const ice = '#cfe3f0', river = kit.water('#3f7391', '#a9d3e0')
    const MANA: [number, number][] = [[1, -11.6], [0.4, -9.6], [-0.7, -7.4], [-1.9, -4.8], [-2.5, -1.8], [-2.8, 1], [-2.8, 3.4], [-2.3, 5.6], [-0.9, 7.1], [1.1, 8.3], [2.9, 9.7]]
    kit.path(root, '#dbe7f3', MANA, 1.15, { y: 0.015 }); kit.path(root, river, MANA, 0.75, { y: 0.03 })
    const shore: [number, number][] = [[0.7, 13], [0.7, 11.1], [2, 10], [3.2, 9.4], [4.8, 9.1], [6.6, 9.5], [7.9, 10.7], [9.6, 11.6], [11.4, 11.9], [15, 15], [8, 20], [2, 20], [0.7, 15.6]]
    kit.area(root, ice, shore.map(([x, z]): [number, number] => [x + 0.1, z - 0.14]), { h: 0.03, rim: R - 0.01 })
    kit.area(root, kit.water('#24506e', '#6fa6bf'), shore, { h: 0.05, rim: R })

    const CZ = -5, IZ = -2.6 // Krossobanen and the icefall
    // ---------- the town ----------
    const walls = ['#d9a441', '#b8433a', '#efe6d2', '#6f8f6a', '#c97f4a', '#7f97b0'], SQ: [number, number] = [0.7, 1]
    const homes: [number, number, number?][] = [[-1.2, -1.7], [-0.9, -3.3], [-0.5, -5], [-1.4, -0.1], [2.6, -0.8], [2.9, 0.5], [3.3, 1.9], [2.6, 3], [-1.4, 1.5], [1.6, -2.2], [1.7, -3.8], [1.5, -5.5], [0.1, 5.2], [1.05, 6.75], [3.6, 7.6], [4.8, 7.2], [6.1, 7.9], [2.4, -6.6]]
    homes.forEach(([x, z], i) => kit.house(root, walls[(i * 5) % 6], x, z, { w: 0.66, d: 0.78, h: 0.5 + 0.28 * dice(i, 3), y: up(x, z) - 0.03, roof: snow, turn: (i % 2 ? Math.PI / 2 : 0) + 0.2 * (dice(i, 2) - 0.5), floors: dice(i, 3) > 0.45 ? 2 : 1 }))
    for (const [x, z] of [[-0.75, 2.2], [2.1, 2.1], [-0.75, 0.3], [2, -0.4], [0.2, -2.6], [1, 4.4], [-4.2, 2.6], [0.2, -5.2], [2, 8.2]]) kit.lamp(root, x, z)
    // Rjukanbanen: between the town and the river, then over to the south bank and the quay at Mæl, south of the river mouth, where the wagons went on by boat.
    const line = new T.CatmullRomCurve3(([[-1.5, 4.2], [-1.05, 5.2], [-0.4, 6.2], [0.15, 7.1], [0.35, 8], [0.4, 9], [0.8, 9.9], [1.15, 10.6], [1.2, 11.6]] as [number, number][]).map(([x, z]) => v3(x, 0, z))), LEN = line.getLength(), nearLine = (x: number, z: number) => line.getSpacedPoints(24).some((p) => Math.hypot(p.x - x, p.z - z) < 0.5)
    kit.path(root, '#dfe6ee', [[1.6, -8.5], [0.7, -7.2], [0.5, -4.4], [0.6, -1.5], [0.7, 1], [0.6, 3.4], [1.2, 5.4], [2.3, 7.1], [3.6, 8.7]], 0.5, { y: 0.02 })
    // The square, with the founder on a plinth.
    kit.disk(root, '#a9aebc', 1.4, 0.035, SQ[0], 0, SQ[1], 1.4, 36)
    kit.box(root, '#8a8f9c', 0.3, 0.4, 0.3, -0.35, 0, 0.45); kit.lathe(root, '#5f7d72', [[0, 0], [0.11, 0], [0.09, 0.2], [0.1, 0.38], [0, 0.42]], -0.35, 0.4, 0.45, 10); kit.ball(root, '#5f7d72', 0.075, -0.35, 0.9, 0.45)
    // Hydro's furnace house, where the lightning was kept.
    const FX = -3.98, FZ = -1.7 // south of the river, as the factories are
    kit.block(root, '#b98a63', 1.7, 0.85, 1, FX, FZ, { roof: snow, floors: 2, bays: 4 }); kit.disk(root, '#8a5648', 0.13, 1.9, FX + 0.6, 0, FZ - 0.25, 0.09, 12)
    kit.box(root, '#3b3f4c', 0.4, 0.5, 0.04, FX - 0.35, 0, FZ + 0.52)
    // Trees on both sides, below the rock.
    const busy = (x: number, z: number) => Math.hypot(x, z) > R - 0.5 || up(x, z) > 3.4 || up(x, z) < 0.12 || (x > 0 && (Math.abs(z - IZ) < 1 || Math.abs(z - CZ) < 0.8 || Math.hypot(x - 5.6, z - 1) < 1.8 || Math.hypot(x - 3.4, z - 5.2) < 1.45 || nearLine(x, z))) || Math.hypot(x - VX, z - VZ) < 2.6 || Math.hypot(x - FX, z - FZ) < 1.5 || (x > -8.8 && x < -6.4 && z > 8) || (z < -2.2 && z > -5.6 && Math.abs(x + 4.3 - (z + 2.2) * 0.95) < 0.75)
    for (const [x, z, r, n, s] of [[5.2, 4.2, 1.9, 16, 2], [3.4, -7.6, 1.4, 9, 5], [-6.4, 2.2, 1.8, 14, 8], [-5, -5, 1.9, 16, 3], [8.6, 5.6, 2, 16, 4], [-10.5, 11.2, 1.8, 10, 6], [12.6, 7.6, 1.6, 9, 9]]) kit.forest(root, x, z, r, n, { height: up, skip: busy, seed: s, size: 0.72, kind: (p, a, b, h, y) => kit.spruce(p, a, b, h, y, { snow: true, color: '#2d5f56' }) })

    // ---------- the sun mirrors ----------
    const LX = 6.6, LZ = 1, MY = up(LX, LZ) + 1, mirrors: T.Group[] = []
    kit.box(root, '#8b8f9c', 1.2, 0.2, 3.3, LX + 0.1, up(LX, LZ) - 0.02, LZ)
    for (const z of [-1.5, 0, 1.5]) for (const x of [-0.4, 0.1]) kit.rod(root, steel, [LX + x, up(LX + x, LZ + z) - 0.2, LZ + z], [LX + x, Math.max(up(LX + x, LZ + z), up(LX, LZ) + 0.05), LZ + z], 0.06)
    const eye = v3(LX - 0.1, MY + 0.25, LZ), square = v3(SQ[0], 0.05, SQ[1])
    const gold = kit.lit('#ffe99a')
    const optics = kit.live(root)
    for (const s of [-1, 0, 1]) {
      kit.rod(root, steel, [LX, MY - 0.9, LZ + s * 1.08], [LX, MY + 0.2, LZ + s * 1.08], 0.07)
      const m = kit.live(optics, LX - 0.08, MY + 0.3, LZ + s * 1.08)
      kit.box(m, steel, 1.02, 1.3, 0.08, 0, -0.65, -0.05); kit.box(m, gold, 0.92, 1.2, 0.04, 0, -0.6, 0); kit.box(m, '#e8c66a', 0.92, 0.03, 0.05, 0, 0, 0.005); kit.box(m, '#e8c66a', 0.03, 1.2, 0.05, 0, -0.6, 0.005)
      mirrors.push(m)
    }
    const halo = kit.halo(optics, '#ffdf7a', 3.2, eye.x - 0.3, eye.y, eye.z, { strength: 0.5, always: true })
    const see = (opacity: number, color = '#ffd955') => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide })
    const beamPaint = see(0.3), patchPaint = see(0.62, '#ffe07a'), beam = kit.live(optics, ...eye.toArray()), patch = kit.live(optics)
    beam.rotation.order = patch.rotation.order = 'YXZ'
    { const m = kit.mesh(beam, new T.CylinderGeometry(1.25, 1, 1, 28, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), beamPaint); m.scale.set(1, 0.55, 1) }
    kit.disk(patch, patchPaint, 1.3, 0.012, 0, 0, 0, 1.3, 36)
    const aimAt = v3(0, 0, 0)
    /** Points all three mirrors, the beam and the patch of light at `spot`. `power` 0 is a cloud in front of the sun. */
    const shine = (spot: V, power = 1, size = 1) => {
      aimAt.copy(spot)
      const d = eye.distanceTo(spot)
      beam.lookAt(spot); beam.scale.set(size, size, d)
      patch.position.copy(spot); patch.scale.setScalar(Math.max(0.01, size))
      for (const m of mirrors) { m.lookAt(spot); m.rotation.x *= 0.45 }
      beam.visible = patch.visible = power > 0.02; beamPaint.opacity = 0.3 * power; patchPaint.opacity = 0.62 * power; halo.material.opacity = 0.5 * power
    }
    const idleSun = () => shine(square, 1 - night())

    // The square's regulars. They know where to stand.
    const crowd = kit.live(root, 0, 0, -0.7), regulars = ([[0.1, 2.1, '#d8573c', '#f2efe8'], [0.85, 1.35, '#2f8fd0', '#e2b04a'], [1.45, 2, '#7a4f9a', '#d8573c']] as [number, number, string, string][]).map(([x, z, coat, hat]) => {
      const p = kit.person(crowd, x, 0.04, z, { coat, hat, size: 1.25, turn: 0.35 }), chair = kit.live(crowd, x, 0.04, z)
      chair.rotation.y = 0.35
      kit.box(chair, '#e8f0f4', 0.3, 0.035, 0.36, 0, 0.17, 0.04); { const b = kit.box(chair, coat, 0.3, 0.42, 0.03, 0, 0.17, -0.13); b.rotation.x = -0.45 }
      for (const s of [-1, 1]) for (const k of [-0.1, 0.2]) kit.rod(chair, '#b98a5a', [s * 0.13, 0, k], [s * 0.13, 0.19, k], 0.015)
      const shades = kit.live(p.head, 0, 0.072, 0.085); kit.box(shades, '#15131c', 0.15, 0.045, 0.02, 0, -0.02, 0)
      return { ...p, chair, shades, x, z }
    })
    const frosty = kit.live(crowd, 0.55, 0.04, 2.6), belly = kit.live(frosty), noggin = kit.live(frosty, 0, 0.62, 0)
    kit.ball(belly, '#ffffff', 0.25, 0, 0.2, 0, 0.22); kit.ball(belly, '#ffffff', 0.18, 0, 0.47, 0); kit.ball(noggin, '#ffffff', 0.14, 0, 0.1, 0); { const c = kit.cone(noggin, '#ef8a32', 0.03, 0.16, 0, 0.09, 0.12, 8); c.rotation.x = Math.PI / 2 }; kit.disk(noggin, '#2b2430', 0.12, 0.17, 0, 0.2, 0); kit.disk(noggin, '#2b2430', 0.18, 0.025, 0, 0.2, 0)
    for (const s of [-1, 1]) kit.ball(noggin, '#2b2430', 0.02, s * 0.05, 0.14, 0.125)
    const cool = kit.live(noggin, 0, 0.14, 0.14); kit.box(cool, '#15131c', 0.22, 0.06, 0.03, 0, -0.03, 0)
    act('sunmirror', crowd, {
      seconds: 10,
      cues: [[0.3, () => sound.hiss({ from: 700, to: 250, dur: 1.2, vol: 0.08 })], [1.6, () => sound.glide(180, 320, { dur: 0.7, type: 'triangle', vol: 0.07 })], [2.2, () => sound.tune('60:2 64:2 67:2 72:3', { bpm: 190, voice: 'glass', vol: 0.09 })], [5, () => { sound.tune('72 76 79 84:3', { bpm: 280, voice: 'brass', vol: 0.09 }); sparks.burst([SQ[0], 0.7, SQ[1]], { n: 26, colors: ['#ffe07a', '#fff6dd'], gravity: 0.6, up: 0.8, life: 1.6 }) }], ...[5.4, 5.7, 6].map((s, i): [number, () => void] => [s, () => sound.note(50 + i * 4, { voice: 'wood', dur: 0.1, vol: 0.16 })]), [7.6, () => sound.glide(700, 240, { dur: 0.9, type: 'triangle', vol: 0.07 })]],
      play(t) {
        if (t === 0) idleSun()
        else if (t < 1.7) shine(square, 1 - ramp(t, 0, 0.7))
        else {
          // Out from behind the mountain, over the river and the rooftops, and then home.
          const a = ramp(t, 1.7, 3.2), b = ramp(t, 3.2, 5), p = v3(lerp(lerp(-4.4, -1.6, a), square.x, b), 0, lerp(lerp(4.6, -0.7, a), square.z, b)); p.y = 0.05 + 0.75 * hold(t, 2.3, 2.9, 3.7, 4.5)
          shine(p, ramp(t, 1.7, 2.1), 0.8 + 0.2 * b)
        }
        const cold = hold(t, 0.4, 0.8, 4.7, 5), warm = hold(t, 5, 5.3, 9.3, 9.8), sit = hold(t, 5.4, 5.8, 9.3, 9.8)
        regulars.forEach((p, i) => {
          p.g.position.set(p.x + 0.012 * cold * Math.sin(t * 45 + i), 0.04 - 0.02 * sit, p.z)
          p.armL.rotation.z = 0.5 * cold; p.armR.rotation.z = -0.5 * cold; p.armL.rotation.x = p.armR.rotation.x = -1.1 * cold - 0.5 * sit
          // One of them sees it coming and points.
          if (i === 1) { const see = hold(t, 2.4, 2.7, 4.6, 4.9); p.armR.rotation.x = lerp(p.armR.rotation.x, -2.2, see); p.g.rotation.y = 0.35 + (t > 0 ? 1 : 0) * see * lerp(-1.4, 0.4, ramp(t, 2.6, 4.6)) } else p.g.rotation.y = 0.35
          p.head.rotation.x = -0.35 * warm; p.legL.rotation.x = p.legR.rotation.x = -1.5 * sit
          p.chair.visible = sit > 0.01; p.chair.scale.setScalar(Math.max(0.01, 1.25 * pop(sit))); p.shades.visible = warm > 0.4
        })
        const melt = hold(t, 5.6, 8.3, 9.4, 9.9)
        belly.scale.set(1 + 0.45 * melt, 1 - 0.5 * melt, 1 + 0.45 * melt); noggin.position.y = 0.62 - 0.33 * melt; noggin.rotation.z = -0.25 * melt; cool.visible = t > 6.2 && t < 9.6
      },
      focus: 0.33, look: [1.4, 1.1, 1.3],
    })

    // ---------- Krossobanen ----------
    // The mountain bulges, so the cables go over a mast. The cabins hang a whole unit below them and need the room.
    const low = v3(3.5, 2.35, CZ + 0.4), mast = v3(6.3, 7.05, CZ + 0.2), high = on(8.2, CZ, 2), HY = up(8.9, CZ), LSX = low.x - 0.87
    kit.box(root, '#c9b48c', 0.8, low.y - 0.1, 0.8, LSX, -0.05, low.z); kit.box(root, kit.window, 0.5, 0.3, 0.82, LSX, low.y - 0.65, low.z); kit.box(root, snow, 0.95, 0.09, 0.95, LSX, low.y - 0.15, low.z)
    kit.box(root, '#efe6d2', 1.1, 1.8, 1.5, high.x + 0.85, HY - 0.3, CZ); kit.box(root, kit.window, 0.9, 0.4, 1.52, high.x + 0.85, HY + 0.75, CZ); kit.box(root, snow, 1.25, 0.1, 1.65, high.x + 0.85, HY + 1.5, CZ)
    const DY = Math.max(up(8.1, CZ + 1.5), up(8.8, CZ + 1.5), up(8.5, CZ + 0.9)) + 0.18; kit.box(root, '#a0764f', 1.1, 0.07, 1.2, high.x + 0.25, DY, CZ + 1.45)
    kit.rod(root, steel, [mast.x, up(mast.x, mast.z) - 0.2, mast.z], [mast.x, mast.y + 0.06, mast.z], 0.07); kit.box(root, steel, 0.12, 0.07, 1.3, mast.x, mast.y + 0.02, mast.z)
    for (const x of [-0.4, 0.4]) for (const z of [-0.5, 0.5]) { const p = on(high.x + 0.25 + x, CZ + 1.45 + z, -0.1); kit.rod(root, '#7a5638', [p.x, p.y, p.z], [p.x, DY + 0.02, p.z], 0.04) }
    const goldDay = new T.Color('#ffe99a'), goldNight = new T.Color('#55648c')
    every(() => gold.color.lerpColors(goldDay, goldNight, night()))
    const lift = kit.live(root), cabins = ['#c8372d', '#2f6fb0'].map((c, i) => {
      const s = v3(0, 0, i ? 0.55 : -0.55), a = low.clone().add(s), m = mast.clone().add(s), b = high.clone().add(s), g = kit.live(lift); g.scale.setScalar(1.6)
      for (const [p, q] of [[v3(LSX, low.y - 0.1, a.z * 0.5 + low.z * 0.5), a], [a, m], [m, b]]) kit.rod(lift, '#3a3f4c', p.toArray(), q.toArray(), 0.016)
      kit.rod(g, '#3a3f4c', [0, 0, 0], [0, -0.05, 0], 0.02); kit.box(g, c, 0.52, 0.15, 0.4, 0, -0.62, 0); kit.box(g, c, 0.56, 0.05, 0.44, 0, -0.07, 0)
      for (const x of [-1, 1]) for (const z of [-1, 1]) kit.box(g, c, 0.035, 0.42, 0.035, x * 0.24, -0.48, z * 0.18)
      return { a, m, b, g }
    })
    // Pale people go up, golden people come down.
    const face = (skin: string, coat: string, hat: string, p: T.Object3D, x = 0, z = 0) => kit.person(p, x, -0.6, z, { skin, coat, hat, size: 0.9, turn: 0.2 })
    const pale = [face('#cfdbe6', '#5c6b82', '#3a4660', cabins[1].g, -0.12, 0.03), face('#cfdbe6', '#6f6470', '#7a3f35', cabins[1].g, 0.13, 0.03)]
    const tan = [face('#d98a4a', '#5c6b82', '#3a4660', cabins[1].g, -0.12, 0.03), face('#d98a4a', '#6f6470', '#7a3f35', cabins[1].g, 0.13, 0.03)]
    const deck = v3(high.x + 0.25, DY + 0.07, CZ + 1.5), basking = [0, 1].map((i) => { const g = kit.live(lift, deck.x - 0.22 + i * 0.5, deck.y, deck.z), p = kit.person(g, 0, 0.02, 0, { coat: i ? '#6f6470' : '#5c6b82', skin: '#cfdbe6', hat: i ? '#7a3f35' : '#3a4660', size: 1.35 }), hot = kit.live(p.head); kit.ball(hot, '#ffb347', 0.087, 0, 0.065, 0.003); for (const s of [-1, 1]) kit.ball(hot, '#241d2b', 0.013, s * 0.032, 0.07, 0.085); return { g, p, hot } })
    let phase = 0
    const HALF = (mast.x - low.x) / (high.x - low.x)
    const hang = (k: number) => cabins.forEach(({ a, m, b, g }, i) => { const f = i ? k : 1 - k; f < HALF ? g.position.lerpVectors(a, m, f / HALF) : g.position.lerpVectors(m, b, (f - HALF) / (1 - HALF)) })
    act('krossobanen', lift, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('79 84', { bpm: 260, vol: 0.08 })], [0.8, () => sound.glide(120, 190, { dur: 2.4, type: 'triangle', vol: 0.06 })], [3.7, () => { sound.tune('67 72 76 79:3', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(deck.clone().setY(deck.y + 0.9), { n: 34, colors: ['#ffe07a', '#ffb347', '#ffffff'], up: 2 }) }], [6.8, () => sound.glide(190, 120, { dur: 2, type: 'triangle', vol: 0.06 })], [9, () => sound.tune('76 79 84:2', { bpm: 300, voice: 'glass' })]],
      play(t) {
        if (t === 0) phase = 0
        const k = lerp(0.03, 0.97, t < 6 ? ramp(t, 0.6, 3.4) : 1 - ramp(t, 6.7, 9.2)); hang(k); cabins[1].g.updateMatrixWorld()
        const rise = t > 0.2 && t < 3.6, sun = t > 6.5 && t < 9.85, top = hold(t, 3.6, 3.9, 6.2, 6.5)
        pale.forEach((p, i) => { p.g.visible = rise; p.head.rotation.x = 0.3 * (1 - ramp(t, 1.6, 2.8)); p.armL.rotation.z = p.armR.rotation.z = 0; if (i) p.armR.rotation.x = -2.4 * ramp(t, 2.4, 2.8) })
        tan.forEach((p, i) => { p.g.visible = sun; p.armL.rotation.z = -2.5 * ramp(t, 7, 7.3) + 0.4 * Math.sin(t * 11 + i) * ramp(t, 7, 7.3); p.armR.rotation.z = -p.armL.rotation.z })
        basking.forEach(({ g, p, hot }, i) => { g.visible = top > 0.02; g.scale.setScalar(Math.max(0.01, pop(top))); p.head.rotation.x = -0.4 * hold(t, 3.9, 4.3, 6, 6.3); hot.visible = t > 4.3 + i * 0.5; p.armL.rotation.z = -1.5 * ramp(t, 4, 4.4); p.armR.rotation.z = 1.5 * ramp(t, 4, 4.4) })
      },
      idle(_, dt) { phase += dt * 0.2; hang(0.5 - 0.47 * Math.cos(phase)) },
      focus: 0.24, look: cabins[1].g,
    })

    // ---------- Vemork, and the waterfall it swallowed ----------
    const FY = 1.65
    kit.block(root, '#a59a8d', 3, 1.45, 0.95, ...vm(0, 0), { y: FY, turn: FACING, roof: '#7b7670', floors: 2, bays: 9, trim: '#d8cfc0', lit: 0.8 })
    for (const s of [-1.25, 1.25]) kit.block(root, '#b0a596', 0.75, 1.95, 1.15, ...vm(s, 0.05), { y: FY, turn: FACING, roof: snow, floors: 3, bays: 2, trim: '#d8cfc0', lit: 0.8 })
    { const [x, z] = vm(0, 1); kit.halo(root, '#ffc766', 4, x, FY + 0.8, z, { strength: 0.3 }) }
    const pipes = Array.from({ length: 6 }, (_, i) => { const u = -0.8 + i * 0.32, end = vm(u, -0.4), pts = [...[-2.65, -2.4, -2.15, -1.9, -1.65, -1.4, -1.15].map((v, j) => on(...vm(u - 0.25 + j * 0.035, v), 0.26)), v3(end[0], FY + 0.9, end[1])]; kit.tube(root, '#8e5b48', pts.map((p) => p.toArray() as [number, number, number]), 0.085); return new T.CatmullRomCurve3(pts) })
    { const g = on(...vm(-0.2, -2.8), -0.15); kit.box(root, '#d8cfc0', 2.4, 0.5, 0.4, g.x, g.y, g.z).rotation.y = FACING }
    // The fall.
    const FALL = 1.15, foam = kit.water('#d6ecf7', '#ffffff'), power = kit.live(root), wide = kit.live(power, FALL, 0, 0)
    { const g = new T.PlaneGeometry(1.15, 1, 6, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.5 - p.getY(i), z = lerp(-12.95, -11.15, k ** 0.75); p.setXYZ(i, p.getX(i) * (0.75 + 0.5 * k), lerp(4.35, 0.05, k), z + 0.1 + 0.05 * Math.sin(i * 2.7)) } g.computeVertexNormals(); kit.mesh(wide, g, foam) }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = FALL + s * (0.72 + 0.1 * i), y = 3.6 - i * 0.85; let z = -11; while (z > -13 && up(x, z) < y) z -= 0.02; kit.cone(root, '#c4e2f2', 0.17, 0.8 + 0.3 * dice(i, s), x, y, z + 0.06, 7).rotation.x = Math.PI }
    const smoke = [0, 1, 2].map((i) => { const c = kit.cloud(power, FALL - 0.5 + i * 0.5, 0.35, -10.9 + (i % 2) * 0.3, 0.55, '#eef6fb'); return c })
    // Lines from Vemork to the furnace house.
    const wire = [v3(vm(1.25, 0.3)[0], FY + 2.05, vm(1.25, 0.3)[1]), v3(-3.4, up(-3.4, -5.6) + 2.5, -5.6), v3(FX + 0.3, 1.4, FZ - 0.2)]
    { const p = wire[1]; for (const s of [-1, 1]) kit.rod(root, steel, [p.x + s * 0.22, p.y - 2.6, p.z], [p.x, p.y, p.z], 0.035); kit.box(root, steel, 0.7, 0.05, 0.05, p.x, p.y - 0.12, p.z); for (const s of [-0.3, 0, 0.3]) for (let i = 0; i < 2; i++) kit.tube(root, '#2f3442', [wire[i].clone().add(v3(s * 0.8, -0.1, s * 0.4)), wire[i].clone().lerp(wire[i + 1], 0.5).add(v3(s, -0.35, 0)), wire[i + 1].clone().add(v3(s, -0.1, 0))].map((q) => q.toArray() as [number, number, number]), 0.012) }
    const drops = pipes.flatMap((c, i) => [0, 1, 2].map((j) => { const g = kit.live(power); kit.ball(g, '#6fd0f0', 0.15); return { g, c, at: 1.4 + i * 0.09 + j * 0.75 } }))
    const pulses = Array.from({ length: 7 }, (_, i) => { const g = kit.live(power); kit.ball(g, kit.lit('#ffe25a'), 0.12); return { g, at: 4.1 + i * 0.4 } })
    const lamps = Array.from({ length: 9 }, (_, i) => { const [x, z] = vm(((i + 0.5) / 9 - 0.5) * 3, 0.52), g = kit.live(power, x, FY + 0.15, z); g.rotation.y = FACING; if (i > 1 && i < 7) for (const y of [0.05, 0.75]) kit.box(g, kit.lit('#ffd75e'), 0.2, 0.46, 0.05, 0, y, 0); return g })
    const oven = kit.live(power, FX, 0, FZ + 0.55); for (const x of [-0.64, -0.21, 0.21, 0.64]) for (const y of [0.08, 0.5]) kit.box(oven, kit.lit('#9fe3ff'), 0.24, 0.27, 0.05, x, y, 0)
    const sack = (p: T.Object3D, s = 1) => { const g = kit.live(p); kit.ball(g, '#e6d3a4', 0.2 * s, 0, 0.17 * s, 0, 0.2 * s, 0.14 * s); kit.ball(g, '#c9b07a', 0.07 * s, 0, 0.39 * s, 0); kit.box(g, '#3f8a4a', 0.2 * s, 0.13 * s, 0.02, 0, 0.12 * s, 0.135 * s); return g }
    const sacks = [0, 1, 2].map(() => sack(power, 1.25)), follow = kit.live(power)
    act('vemork', power, {
      seconds: 10,
      cues: [[0.2, () => sound.hiss({ from: 700, to: 900, dur: 1.6, vol: 0.2 })], [1.4, () => sound.glide(900, 160, { dur: 1.4, vol: 0.09 })], [2.6, () => sound.glide(50, 130, { dur: 2, type: 'sawtooth', vol: 0.07 })], ...[4.1, 4.5, 4.9, 5.3].map((s, i): [number, () => void] => [s, () => sound.note(84 + i * 2, { voice: 'glass', dur: 0.15 })]), [5.4, () => { sound.hiss({ from: 3000, to: 1500, dur: 0.5, vol: 0.18 }); sparks.burst([FX, 1.4, FZ + 0.6], { n: 40, colors: ['#9fe3ff', '#ffffff', '#ffe25a'], up: 2, speed: 2 }) }], ...[6.2, 6.7, 7.2].map((s, i): [number, () => void] => [s, () => sound.note(52 + i * 5, { voice: 'wood', vol: 0.16 })])],
      play(t) {
        // The fall shrinks to a trickle as the pipes drink it, and comes back when we stop looking.
        const dry = hold(t, 1.2, 2.6, 9, 9.8); wide.scale.x = 1 - 0.85 * dry; smoke.forEach((c, i) => c.scale.setScalar(0.55 * (1 - 0.95 * dry) * (1 + 0.15 * Math.sin(t * 5 + i * 2) * part(t, 0, 0.3))))
        drops.forEach(({ g, c, at }) => { const k = part(t, at, at + 1.1); g.visible = k > 0 && k < 1; c.getPoint(k * k, g.position); g.position.y += 0.08 })
        lamps.forEach((g, i) => (g.visible = t > 2.8 + i * 0.13 && t < 9.5))
        pulses.forEach(({ g, at }) => { const k = part(t, at, at + 1.3); g.visible = k > 0 && k < 1; const a = k < 0.5 ? 0 : 1, f = (k * 2) % 1; g.position.lerpVectors(wire[a], wire[a + 1], f); g.position.y -= 0.1 + 0.6 * f * (1 - f) })
        oven.visible = t > 5.4 && t < 8.6 && dice(Math.floor(t * 14), 2) > 0.25
        sacks.forEach((g, i) => { const a = 6 + i * 0.5, k = part(t, a, a + 0.8); g.visible = k > 0; g.position.set(lerp(FX - 0.35, FX - 0.75 + i * 0.55, k), 0.7 * hop(t, a, a + 0.55), lerp(FZ + 0.5, FZ + 1.15, k)); g.scale.setScalar(Math.max(0.01, 1 - ramp(t, 9.4, 9.9))); g.rotation.z = 0.2 * boing(t, a + 0.6) })
        pan(follow, t, [[0, -2.2, 2, -6], [0.4, -2.2, 2, -6], [1.5, -0.6, 3.6, -10.6], [2.6, -2.4, 3.2, -10], [4.2, -2.6, 2.3, -9], [6, FX + 0.3, 0.5, FZ + 0.2], [7.8, FX + 0.3, 0.5, FZ + 0.2], [9.4, -2.2, 2, -6]])
      },
      // Along with the water: from the fall into the pipes, through the station, over the wires, to the factory.
      focus: 0.36, look: follow, walk: [[0, 14, 26, 0.85], [0.4, 14, 26, 0.85], [1.5, 14, 22, 0.55], [4.2, 14, 22, 0.5], [6, 16, 26, 0.45], [7.8, 16, 26, 0.45], [9.4, 14, 26, 0.85]], photo: 5.6,
    })

    // ---------- the saboteurs, by night ----------
    // A suspension bridge crosses the gorge. It was guarded, so they did not use it.
    { const [ax, az] = vm(1.9, 0.9), a = v3(ax, 1.75, az), b = on(3.3, az, 0.06); for (let i = 0; i < 12; i++) { const k = (i + 0.5) / 12, p = a.clone().lerp(b, k); const s = kit.box(root, '#8a6a4c', 0.35, 0.05, 0.4, p.x, p.y - 0.35 * Math.sin(k * Math.PI), p.z); s.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) } for (const z of [-0.2, 0.2]) kit.tube(root, steel, Array.from({ length: 7 }, (_, i) => { const p = a.clone().lerp(b, i / 6); return [p.x, p.y + 0.3 - 0.35 * Math.sin((i / 6) * Math.PI), p.z + z] as [number, number, number] }), 0.02) }
    const raid = kit.live(root), stand = on(1.95, -9.2), planks = kit.live(raid, stand.x, stand.y - 0.1, stand.z)
    for (const s of [-1, 1]) { const k = kit.box(planks, '#c98a4a', 0.1, 1.35, 0.035, s * 0.11, 0, 0); k.rotation.z = s * -0.07; kit.rod(planks, '#d9d2c4', [s * 0.32, 0, 0.05], [s * 0.26, 0.95, 0], 0.02); kit.ring(planks, '#5b4a44', 0.07, 0.015, s * 0.31, 0.14, 0.05).rotation.x = 1.4 }
    kit.halo(planks, '#bcd2ff', 1.6, 0, 0.7, 0.1, { strength: 0.35 })
    const trail = new T.CatmullRomCurve3([on(9.6, -7.6), on(7, -8.6), on(4.7, -8.9), on(3.2, -8.5), on(1.9, -8.2), on(0.8, -8), on(-0.3, -7.9), on(-1, -8.2), v3(vm(0.9, 1.05)[0], FY + 0.05, vm(0.9, 1.05)[1]), v3(vm(0.4, 0.8)[0], FY + 0.05, vm(0.4, 0.8)[1])])
    // White camouflage that catches the moonlight, or nobody would see them. (Any paint works where a colour does.)
    const white = kit.glow('#dfe8ff', '#f4f7fb', 0.75) as unknown as string
    const men = [0, 1, 2].map((i) => { const p = kit.person(raid, 0, 0, 0, { coat: white, trousers: white, hat: white, size: 1.85 }), skis = kit.live(p.g); for (const s of [-1, 1]) kit.box(skis, '#c98a4a', 0.05, 0.02, 0.75, s * 0.05, 0, 0.05); kit.box(p.g, '#7b7f6a', 0.16, 0.2, 0.1, 0, 0.18, -0.12); return { ...p, skis, at: i * 0.35 } })
    const moon = kit.live(raid); kit.halo(moon, '#dfe8ff', 2.4, 0, 0, 0, { strength: 0.5 })
    const boom = kit.live(raid, vm(0.4, 0.6)[0], FY, vm(0.4, 0.6)[1]); boom.rotation.y = FACING; for (const x of [-0.5, 0, 0.5]) kit.box(boom, kit.lit('#ff9a3d'), 0.26, 0.3, 0.05, x, 0.02, 0); kit.halo(boom, '#ff9a3d', 3, 0, 0.3, 0.3, { strength: 0.8, always: true })
    const nose = v3(0, 0, 0)
    secret('gunnerside', raid, {
      seconds: 11, solo: true, when: 'night', otherwise: 'Two skis in the snow, and nobody around. They only moved in the dark.', // needs the same building as Vemork
      cues: [[0.2, () => sound.hiss({ from: 1800, to: 900, dur: 1.4, vol: 0.06 })], [1.4, () => sound.hiss({ from: 1600, to: 700, dur: 1, vol: 0.06 })], ...[2.6, 3, 3.4, 3.8, 4.2, 4.6].map((s): [number, () => void] => [s, () => sound.note(43, { voice: 'wood', dur: 0.08, vol: 0.1 })]), [6.3, () => { sound.glide(80, 32, { dur: 0.7, vol: 0.25 }); sound.hiss({ from: 260, to: 90, dur: 0.6, vol: 0.2 }) }], [8.6, () => sound.tune('57:2 60:2 64:4', { bpm: 150, voice: 'organ', vol: 0.05 })]],
      play(t) {
        men.forEach((p, i) => {
          const d = p.at, k = t < 6 ? 0.36 * ramp(t, 0.1 + d, 2.2 + d) + 0.64 * ramp(t, 2.2 + d, 5 + d) : 1 - 0.64 * ramp(t, 6.7 + d * 0.7, 8.6 + d * 0.7) - 0.36 * ramp(t, 8.6 + d * 0.7, 10.3 + d * 0.7)
          const back = t > 6 ? -1 : 1, u = Math.min(0.999, Math.max(0.001, k))
          p.g.visible = t > 0.1 + d && t < 10.3 + d * 0.7 && !(t > 5 + d && t < 6.7 + d * 0.7)
          trail.getPointAt(u, p.g.position); p.g.position.y = Math.max(p.g.position.y, up(p.g.position.x, p.g.position.z)) + 0.03; trail.getTangentAt(u, nose)
          p.g.rotation.y = Math.atan2(nose.x * back, nose.z * back)
          p.skis.visible = k < 0.4; p.walk(t * (k < 0.4 ? 5 : 11) + i, k < 0.4 ? 0.45 : 0.75)
        })
        moon.position.copy(men[1].g.position); moon.position.y += 0.6; moon.visible = men[1].g.visible
        boom.visible = t > 6.3 && t < 7.3; boom.scale.setScalar(1 + 0.15 * boing(t, 6.3, 30, 4))
        planks.rotation.z = 0.05 * boing(t, 6.35, 30, 4)
      },
      focus: 0.36, look: [2.4, 2.2, -8.4], photo: 4.4,
    })

    // ---------- Gaustatoppen ----------
    const summit = on(GX, GZ)
    // The hut stands on a stone foundation, beside the path and not on it.
    { const h = on(GX + 0.95, GZ + 0.05, -0.14), deep = h.y - up(h.x + 0.31, h.z + 0.23) + 0.15; kit.box(root, '#6b6764', 0.66, deep, 0.49, h.x, h.y - deep, h.z); kit.box(root, '#7a7570', 0.62, 0.42, 0.45, h.x, h.y, h.z); kit.box(root, snow, 0.7, 0.07, 0.53, h.x, h.y + 0.42, h.z); kit.box(root, kit.window, 0.4, 0.14, 0.47, h.x, h.y + 0.17, h.z) }
    kit.rod(root, '#c8372d', [summit.x - 0.3, up(summit.x - 0.3, summit.z - 0.1) - 0.2, summit.z - 0.1], [summit.x - 0.3, summit.y + 1.25, summit.z - 0.1], 0.035); kit.disk(root, '#f2efe8', 0.07, 0.4, summit.x - 0.3, summit.y + 0.5, summit.z - 0.1)
    const view = kit.live(root), hiker = kit.person(view, 0, 0, 0, { coat: '#e2582f', hat: '#2f6fb0', size: 1.5 })
    { kit.box(hiker.g, '#3f8a4a', 0.17, 0.22, 0.12, 0, 0.17, -0.13) }
    const scope = kit.live(hiker.armR, 0.02, -0.16, 0); kit.rod(scope, '#e2b04a', [0, 0, 0], [0, -0.3, 0.02], 0.045)
    const way = [on(GX + 2.8, GZ + 3.7), on(GX + 2.2, GZ + 2.6), on(GX + 1.5, GZ + 2), on(GX + 1, GZ + 1), on(GX + 0.12, GZ + 0.15)], ascent = new T.CatmullRomCurve3(way)
    // Norway as a cake in six pieces. One of them is yours.
    const cake = kit.live(view, GX + 3.2, summit.y + 0.4, GZ + 1), slices = Array.from({ length: 6 }, (_, i) => {
      const g = kit.live(cake), a = (i / 6) * TAU - 0.5, tone = i ? ['#8fb7a0', '#7fa8c2'][i % 2] : '#ffd24a', edge = Array.from({ length: 7 }, (_, j): [number, number] => [Math.cos(a + (j / 6) * (TAU / 6)) * 1.45, Math.sin(a + (j / 6) * (TAU / 6)) * 1.45])
      kit.cut(g, tone, [[0, 0], ...edge], 0.16); if (i) for (let j = 0; j < 3; j++) { const b = a + 0.3 + j * 0.22, r = 0.75 + 0.28 * (j % 2); kit.cone(g, snow, 0.12, 0.3, Math.cos(b) * r, Math.sin(b) * r - 0.1, 0.1, 5) }
      return { g, mid: a + TAU / 12 }
    })
    { const g = slices[0].g; kit.sign(g, '1/6', 0.42, 0.95, 0.02, 0.1, { bg: '#ffd24a', ink: '#5b3a1e' }) }
    act('gausta', view, {
      seconds: 9.5,
      cues: [...[0.3, 0.7, 1.1, 1.5, 1.9, 2.3].map((s, i): [number, () => void] => [s, () => sound.note(55 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.12 })]), [3.5, () => sound.tune('60:.5 64:.5 67:.5 72:.5 76:.5 79:2', { bpm: 260, voice: 'glass' })], [5.4, () => { sound.tune('79 84:3', { bpm: 240, voice: 'brass', vol: 0.09 }); sparks.burst(cake.localToWorld(v3(1.4, 0.3, 0.3)), { n: 26 }) }]],
      play(t) {
        const k = ramp(t, 0.1, 3); hiker.g.visible = t > 0.05 && t < 9.3
        ascent.getPointAt(k, hiker.g.position); hiker.g.position.y = Math.max(hiker.g.position.y, up(hiker.g.position.x, hiker.g.position.z)) + 0.02
        hiker.g.rotation.y = lerp(3.6, 0.9, ramp(t, 2.8, 3.2)); hiker.walk(t * 12, k < 1 ? 0.75 : 0)
        const look = hold(t, 3.2, 3.6, 7.6, 8); scope.visible = look > 0.2; if (k === 1) { hiker.armR.rotation.x = -1.75 * look; hiker.armL.rotation.z = -2.5 * hold(t, 5.5, 5.8, 8.6, 9) }
        slices.forEach(({ g, mid }, i) => { const s = Math.max(0.001, pop(part(t, 3.5 + i * 0.16, 3.95 + i * 0.16)) * (1 - ramp(t, 8.6, 9.1))), out = i ? 0 : 0.5 * hold(t, 5.2, 5.6, 8.3, 8.6); g.visible = t > 3.5 + i * 0.16; g.scale.setScalar(s * (i ? 1 : 1 + 0.6 * out)); g.position.set(Math.cos(mid) * out, Math.sin(mid) * out, out * 0.5) })
        cake.rotation.y = -0.15 + 0.12 * Math.sin(t * 1.3)
      },
      focus: 0.36, look: [GX + 1.9, 7.9, GZ + 1.2],
    })
    // The door that was never mentioned, and what is behind it.
    const DX = GX + 2, DZ = GZ + 5.1, rail = kit.live(root), door = on(DX, DZ, -0.12)
    const front = kit.live(rail, door.x, door.y, door.z + 0.1); front.rotation.y = 0.25
    kit.box(front, '#8b8f9c', 0.86, 0.86, 0.6, 0, -0.1, -0.24); kit.box(front, '#2a2e3a', 0.56, 0.62, 0.03, 0, 0, 0.06); const leaf = kit.live(front, -0.27, 0, 0.09); kit.box(leaf, '#5d7a58', 0.54, 0.6, 0.05, 0.27, 0, 0); kit.box(leaf, '#e2b04a', 0.05, 0.05, 0.04, 0.45, 0.28, 0.04); kit.ball(front, kit.glow('#ff5a3c', '#a33a2c'), 0.055, 0, 0.72, 0.08)
    const shaft: V[] = Array.from({ length: 25 }, (_, i) => { const k = i / 24; return on(lerp(DX, GX + 0.3, k), lerp(DZ, GZ + 0.6, k), 0.1) })
    const ribs = shaft.slice(1).map((b, i) => { const a = shaft[i], g = kit.live(rail, ...a.clone().lerp(b, 0.5).toArray()); g.lookAt(b); const l = a.distanceTo(b) + 0.03; kit.box(g, '#252936', 0.62, 0.1, l, 0, -0.05, 0); for (const s of [-1, 1]) kit.box(g, '#d9dde6', 0.035, 0.05, l, s * 0.13, 0.05, 0); if (i % 3 === 1) for (const s of [-1, 1]) kit.ball(g, kit.lit('#ffd75e'), 0.055, s * 0.29, 0.07, 0); return g })
    const train = kit.live(rail); for (const z of [-0.28, 0.28]) { kit.box(train, '#e2b04a', 0.36, 0.34, 0.5, 0, 0.1, z); kit.box(train, '#5d7a58', 0.38, 0.12, 0.51, 0, 0.08, z); kit.box(train, snow, 0.32, 0.05, 0.46, 0, 0.44, z) }
    const dish = kit.live(rail, summit.x + 0.1, summit.y - 0.1, summit.z + 0.1); kit.rod(dish, steel, [0, 0, 0], [0, 0.5, 0], 0.05); { const g = kit.group(dish, 0, 0.7, 0); g.rotation.x = 1.2; kit.lathe(g, '#f2efe8', [[0, 0], [0.25, 0.05], [0.45, 0.2], [0.43, 0.21], [0, 0.04]]); kit.rod(g, steel, [0, 0, 0], [0, 0.35, 0], 0.025); kit.ball(g, '#c8372d', 0.06, 0, 0.37, 0) }
    const upward = kit.live(rail) // follows the train up, and stops at the radio on the summit
    secret('railway', rail, {
      seconds: 9,
      cues: [[0.3, () => sound.glide(320, 140, { dur: 0.7, type: 'sawtooth', vol: 0.05 })], [1.2, () => sound.hiss({ from: 300, to: 900, dur: 1.2, vol: 0.1 })], ...Array.from({ length: 11 }, (_, i): [number, () => void] => [2.6 + i * 0.3, () => sound.note(48 + (i % 2) * 3, { voice: 'wood', dur: 0.08, vol: 0.12 })]), ...[6.4, 6.6, 6.8, 7.2, 7.4].map((s, i): [number, () => void] => [s, () => sound.note(i % 3 ? 88 : 93, { voice: 'glass', dur: 0.08, vol: 0.08 })])],
      play(t) {
        leaf.rotation.y = -2.1 * hold(t, 0.3, 1, 8.3, 8.9)
        ribs.forEach((g, i) => { const s = hold(t, 1.1 + i * 0.05, 1.35 + i * 0.05, 8 + (23 - i) * 0.02, 8.3 + (23 - i) * 0.02); g.visible = s > 0.01; g.scale.set(Math.max(0.01, s), 1, 1) })
        const k = ramp(t, 2.5, 6) * 23.99, i = Math.floor(k); train.visible = t > 2.3 && t < 8.2; train.position.lerpVectors(shaft[i], shaft[i + 1], k - i); train.up.set(0, 1, 0); train.lookAt(shaft[i + 1])
        train.scale.setScalar(Math.max(0.01, 1.15 * hold(t, 2.3, 2.6, 7.9, 8.2)))
        const s = hold(t, 6, 6.35, 8.2, 8.6); dish.visible = s > 0.01; dish.scale.setScalar(Math.max(0.01, 1.7 * pop(s))); dish.rotation.y = 0.6 * Math.sin(Math.max(0, t - 6.3) * 2)
        const up = ramp(t, 3, 6.2); upward.position.set(lerp(GX + 1.3, summit.x + 0.4, up), lerp(6.1, summit.y - 0.7, up), lerp(GZ + 3, summit.z + 0.5, up))
      },
      focus: 0.43, look: upward, photo: 4.6,
    })

    // ---------- ice climbing ----------
    const foot = footR(IZ), wall = Array.from({ length: 15 }, (_, i) => on(foot - 0.15 + (i / 14) * 3.45, IZ, 0))
    const icefall = kit.live(root)
    wall.slice(0, -1).forEach((a, i) => { const b = wall[i + 1]; for (let j = 0; j < 4; j++) { const z = (j - 1.5) * 0.36 * (1.15 - i * 0.022), r = 0.18 + 0.08 * dice(i, j); kit.rod(icefall, ['#b4e0f3', '#d4eef9', '#a3d8ef', '#c6e9f7'][j], [a.x, up(a.x, IZ + z) - 0.1, IZ + z], [b.x + 0.02, up(b.x, IZ + z), IZ + z + 0.05 * dice(j, i)], r) } })
    for (let i = 0; i < 6; i++) kit.ball(icefall, '#e6f6fc', 0.3, foot - 0.2, 0.05, IZ - 0.75 + i * 0.3, 0.16, 0.24)
    const climber = kit.person(icefall, 0, 0, 0, { coat: '#ff7a1f', trousers: '#24406f', hat: '#ffd400', size: 1.5, turn: Math.PI / 2 - 0.25 })
    for (const a of [climber.armL, climber.armR]) { kit.rod(a, '#2b2430', [0, -0.12, 0], [0, -0.33, 0.02], 0.014); kit.rod(a, '#d9dde6', [0, -0.33, -0.05], [0, -0.3, 0.13], 0.016) }
    const at = (k: number) => { const f = lerp(1.5, 12.2, k), i = Math.floor(f); return wall[i].clone().lerp(wall[i + 1], f - i).add(v3(-0.2, 0.12, 0)) }
    const perch = (k: number) => climber.g.position.copy(at(k))
    secret('ice', icefall, {
      seconds: 10, solo: true, when: 'day', otherwise: 'The climber has gone in for the night. Try again by day.', // moves the same mirrors as the square
      cues: [...[0.4, 0.9, 1.4, 1.9, 2.4, 6.9, 7.3, 7.7, 8.1].map((s, i): [number, () => void] => [s, () => { sound.note(74 + (i % 4) * 3, { voice: 'glass', dur: 0.2, vol: 0.12 }); sparks.burst(climber.g.position.clone().add(v3(0.1, 0.8, 0)), { n: 6, colors: ['#ffffff', '#c3e8f6'], up: 0.7, speed: 0.7, size: 0.035 }) }]), [3.6, () => sound.tune('76 79 83:2', { bpm: 260, voice: 'glass' })], ...[4.4, 4.7, 5, 5.3].map((s, i): [number, () => void] => [s, () => { sound.glide(1400 - i * 90, 700, { dur: 0.12, vol: 0.08 }); sparks.burst(at(0.62).add(v3(-0.1, 0.2, 0)), { n: 7, colors: ['#6fc4e8'], up: 0.2, speed: 0.6 }) }]), [4.6, () => { sound.glide(500, 330, { dur: 0.18, type: 'triangle' }); sound.glide(500, 330, { dur: 0.18, type: 'triangle', delay: 0.3 }) }], [8.7, () => sound.tune('67 72 76 79:2', { bpm: 320, voice: 'brass', vol: 0.08 })]],
      play(t) {
        if (t === 0) { perch(0.28); climber.walk(0, 0); climber.armL.rotation.set(-2.3, 0, 0); climber.armR.rotation.set(-1.7, 0, 0); climber.g.rotation.set(0, Math.PI / 2 - 0.25, 0); climber.head.rotation.set(0, 0, 0); return void idleSun() }
        const k = lerp(0.28, 0.6, part(t, 0.2, 2.7)) + 0.4 * part(t, 6.7, 8.5) - 0.32 * 0; perch(k)
        const go = hold(t, 0.1, 0.4, 2.5, 2.8) + hold(t, 6.6, 6.8, 8.3, 8.5), beat = Math.sin(t * TAU)
        // The sun arrives. Everybody else in town would be delighted.
        const sunny = ramp(t, 3, 3.9) * (1 - ramp(t, 5.6, 6.5)), spot = square.clone().lerp(at(0.62).add(v3(-0.15, 0.3, 0)), sunny); shine(spot, 1, 1 - 0.35 * sunny); patch.visible = sunny < 0.1
        const no = hold(t, 4.2, 4.5, 6, 6.4), top = hold(t, 8.5, 8.8, 9.6, 10)
        climber.g.position.y -= 0.25 * hold(t, 4.3, 4.6, 6.2, 6.7) * (t < 6.7 ? 1 : 0)
        climber.g.rotation.y = lerp(Math.PI / 2 - 0.25, -0.5, no + top)
        climber.armL.rotation.set(-2.3 - 0.5 * beat * go, 0, -(0.9 * Math.sin(t * 13) + 0.5) * no); climber.armR.rotation.set(-2.1 + 0.5 * beat * go, 0, (0.9 * Math.sin(t * 13) + 0.5) * no)
        climber.legL.rotation.x = -0.5 - 0.4 * beat * go; climber.legR.rotation.x = -0.5 + 0.4 * beat * go; climber.head.rotation.z = 0.35 * Math.sin(t * 13) * no
      },
      idle(t) { idleSun(); climber.armR.rotation.x = -1.9 + 0.5 * Math.sin(t * 2.2) },
      focus: 0.33, look: [foot + 1.6, 2.6, IZ + 0.6], photo: 4.9,
    })

    // ---------- Birkeland's cannon ----------
    const lab = kit.live(root, 3.4, 0.03, 5.2); lab.rotation.y = -0.15
    kit.disk(lab, '#b9a88c', 1.25, 0.04, 0, 0, 0, 1.25, 30)
    const gun = kit.live(lab, -0.35, 0.45, -0.25); gun.rotation.z = 0.12
    kit.rod(gun, '#3f4656', [-0.5, 0, 0], [0.62, 0, 0], 0.12); const coils = Array.from({ length: 6 }, (_, i) => { const c = kit.live(gun, -0.4 + i * 0.18, 0, 0); kit.ring(c, '#c9743a', 0.15, 0.045).rotation.y = Math.PI / 2; const hot = kit.live(c); kit.ring(hot, kit.lit('#9fe3ff'), 0.16, 0.055).rotation.y = Math.PI / 2; return hot })
    for (const s of [-1, 1]) { const w = kit.ring(lab, '#6b4a35', 0.22, 0.035, -0.45, 0.27, -0.25 + s * 0.24); kit.rod(lab, '#6b4a35', [w.position.x, 0.27, w.position.z], [w.position.x, 0.48, -0.25], 0.03) }
    const prof = kit.person(lab, -0.75, 0.04, 0.35, { coat: '#2f3442', hair: '#4a3526', size: 1.4, turn: 0.5 }), engineer = kit.person(lab, 0.95, 0.04, 0.35, { coat: '#6b4a5e', hair: '#8a7a66', size: 1.4, turn: -0.4 })
    for (const s of [-1, 1]) kit.ball(prof.head, '#4a3526', 0.032, s * 0.03, 0.035, 0.085, 0.014); kit.disk(engineer.head, '#241d2b', 0.085, 0.13, 0, 0.13, 0); kit.disk(engineer.head, '#241d2b', 0.13, 0.02, 0, 0.13, 0)
    const zap = kit.live(lab, 0.45, 0.55, -0.2), bolts = [0, 1, 2, 3].map((n) => { const g = kit.live(zap); for (let j = 0; j < 5; j++) { const a = n * 1.57 + 0.3, p = (i: number): [number, number, number] => [Math.cos(a + 0.5 * (dice(i, n) - 0.5)) * i * 0.24, Math.sin(a + 0.5 * (dice(i, n + 9) - 0.5)) * i * 0.24, 0.1 * dice(i, n + 4)]; kit.rod(g, kit.lit(n % 2 ? '#ffffff' : '#9fe3ff'), p(j), p(j + 1), 0.035) } return g })
    const flash = kit.halo(zap, '#bfe9ff', 5, 0, 0, 0.3, { strength: 0.9, always: true }), ball = kit.live(lab); kit.ball(ball, '#2b2430', 0.09)
    const gift = sack(lab, 1.1), flower = kit.live(lab, 0.2, 0.04, 0.75); kit.rod(flower, '#4f9a4a', [0, 0, 0], [0, 1.15, 0], 0.045); for (const s of [-1, 1]) kit.ball(flower, '#4f9a4a', 0.17, s * 0.17, 0.5 + s * 0.1, 0, 0.05, 0.09); for (let i = 0; i < 10; i++) kit.ball(flower, '#ffc928', 0.12, Math.cos((i / 10) * TAU) * 0.24, 1.25 + Math.sin((i / 10) * TAU) * 0.24, 0.02, 0.12, 0.04); kit.ball(flower, '#7a4a2a', 0.18, 0, 1.25, 0.04, 0.18, 0.08)
    secret('cannon', lab, {
      seconds: 10,
      cues: [[0.4, () => sound.glide(90, 480, { dur: 1.5, type: 'sawtooth', vol: 0.06 })], [2, () => { sound.hiss({ from: 3200, to: 300, dur: 0.9, vol: 0.32 }); sound.glide(200, 40, { dur: 0.6, type: 'sawtooth', vol: 0.18 }); sparks.burst(zap.getWorldPosition(v3(0, 0, 0)), { n: 60, colors: ['#ffffff', '#9fe3ff', '#ffe25a'], speed: 3, up: 2.4 }) }], [2.9, () => sound.glide(420, 180, { dur: 0.35, type: 'triangle', vol: 0.09 })], [3.4, () => sound.note(45, { voice: 'wood' })], [4.9, () => sound.tune('76 81:2', { bpm: 300, voice: 'glass' })], [5.6, () => sound.hiss({ from: 2400, to: 2000, dur: 1.2, vol: 0.1 })], [7.2, () => sound.glide(260, 900, { dur: 0.7, vol: 0.09 })], [7.9, () => sound.tune('72 76 79:2', { bpm: 300, voice: 'brass', vol: 0.08 })]],
      play(t) {
        coils.forEach((c, i) => (c.visible = t > 0.4 && t < 2.1 && t > 0.5 + i * 0.22))
        const bang = t > 2 && t < 2.75, tame = t > 5.3 && t < 7
        zap.visible = bang || tame; zap.scale.setScalar(bang ? 1.35 : Math.max(0.01, 0.85 * ramp(t, 5.3, 5.6))); zap.rotation.z = Math.floor(t * 18) * (tame ? 0.35 : 1.1); bolts.forEach((b, i) => (b.visible = tame || dice(Math.floor(t * 20), i) > 0.25)); flash.material.opacity = bang ? 0.45 : 0.25
        // What the cannon was supposed to fire goes about a foot.
        const f = part(t, 2.7, 3.4); ball.visible = t > 2.7 && t < 9.3; ball.position.set(lerp(0.3, 0.72, f), 0.13 + 0.42 * (1 - f * f) + 0.1 * hop(t, 3.4, 3.7), -0.15 + 0.2 * f)
        gun.position.x = -0.35 - 0.16 * hold(t, 2, 2.06, 2.3, 3)
        const jump = hop(t, 2, 2.6), sad = hold(t, 3.4, 3.8, 4.6, 4.9), idea = hold(t, 4.8, 5, 8.9, 9.5)
        prof.g.position.set(-0.75 - 0.15 * hold(t, 2, 2.2, 4.4, 4.9), 0.04 + 0.3 * jump, 0.35); prof.head.rotation.x = 0.5 * sad; prof.armL.rotation.z = -2.5 * (jump + 0.9 * idea); prof.armR.rotation.x = -1.4 * hold(t, 0.2, 0.5, 1.9, 2)
        engineer.g.position.set(0.95 + 0.2 * jump, 0.04 + 0.2 * jump, 0.35); engineer.armR.rotation.z = 2.5 * hold(t, 4.3, 4.6, 6.2, 6.6); engineer.armL.rotation.x = -1.6 * hold(t, 6.4, 6.8, 8.9, 9.4); engineer.head.rotation.z = 0.25 * hold(t, 3.5, 3.8, 4.2, 4.5)
        const s = part(t, 6.4, 6.9); gift.visible = s > 0; gift.position.set(lerp(0.45, 0.2, s), lerp(0.6, 0.04, s * s) + 0.35 * hop(t, 6.4, 6.9), lerp(-0.2, 0.55, s)); gift.scale.set(1, Math.max(0.05, 1 - 0.75 * ramp(t, 7, 7.4)), 1); if (t > 9.2) gift.scale.setScalar(Math.max(0.01, 1 - ramp(t, 9.2, 9.7)))
        const g = pop(part(t, 7.1, 7.9)) * (1 - ramp(t, 9.3, 9.8)); flower.visible = t > 7.1; flower.scale.setScalar(Math.max(0.01, 1.2 * g)); flower.rotation.z = 0.1 * Math.sin(t * 4)
      },
      focus: 0.24, look: [0.1, 0.7, 0.1], photo: 2.3,
    })

    // ---------- the Sun Festival, over the bridge Fabrikkbrua ----------
    const BZ = 3.35; for (let i = 0; i < 9; i++) kit.box(root, '#9a6b48', 0.23, 0.07, 0.72, -3.75 + i * 0.235, 0.1 + 0.2 * Math.sin((i / 8) * Math.PI), BZ); for (const z of [-0.36, 0.36]) kit.tube(root, '#c8372d', [[-3.8, 0.38, BZ + z], [-2.8, 0.62, BZ + z], [-1.8, 0.38, BZ + z]], 0.035)
    const arch = (x: number) => (x > -3.85 && x < -1.75 ? 0.17 + 0.2 * Math.sin(((x + 3.75) / 1.9) * Math.PI) : 0.02)
    const fest = kit.live(root), prince = kit.person(fest, -4.25, 0.02, BZ, { coat: '#f2a71e', trousers: '#d8573c', size: 1.5, turn: 0.5 })
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, c = kit.cone(prince.head, '#ffc928', 0.05, 0.16, Math.cos(a) * 0.12, 0.08 + Math.sin(a) * 0.12, -0.05, 6); c.rotation.z = a - Math.PI / 2 } kit.ball(prince.head, '#ffc928', 0.14, 0, 0.08, -0.05, 0.14, 0.03)
    const child = kit.live(prince.g, 0, 0.62, 0.08); kit.ball(child, '#fff6dd', 0.09, 0, 0, 0, 0.12); kit.ball(child, '#f0c09a', 0.065, 0, 0.13, 0.02); for (const s of [-1, 1]) kit.ball(child, '#241d2b', 0.01, s * 0.025, 0.14, 0.08); kit.cone(child, '#ffc928', 0.05, 0.09, 0, 0.18, 0.01)
    const revel = ['#e0442f', '#5aa0d8', '#7a4f9a', '#4f9a4a', '#e87fa3'].map((c, i) => { const g = kit.live(fest); kit.lathe(g, c, [[0, 0], [0.2, 0], [0.16, 0.25], [0.11, 0.45], [0, 0.5]], 0, 0, 0, 12); kit.ball(g, '#f0c09a', 0.13, 0, 0.6, 0); if (i % 2) kit.cone(g, '#ffd24a', 0.12, 0.3, 0, 0.68, 0); else { kit.ball(g, '#ffd24a', 0.13, 0, 0.66, -0.02, 0.1); for (const s of [-1, 1]) kit.ball(g, '#ffd24a', 0.06, s * 0.13, 0.78, 0) } for (const s of [-1, 1]) { kit.rod(g, c, [s * 0.1, 0.4, 0], [s * 0.3, 0.72, 0.05], 0.045); kit.ball(g, '#241d2b', 0.018, s * 0.045, 0.62, 0.12) } return g })
    const sol = kit.live(fest, -5.6, 0, 0.6); kit.ball(sol, kit.lit('#ffd23f'), 0.75); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, c = kit.cone(sol, kit.lit('#ffb02e'), 0.15, 0.45, Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0, 6); c.rotation.z = a - Math.PI / 2 } for (const s of [-1, 1]) kit.ball(sol, '#5b3a1e', 0.075, s * 0.25, 0.12, 0.7); kit.tube(sol, '#5b3a1e', [[-0.3, -0.13, 0.67], [0, -0.32, 0.7], [0.3, -0.13, 0.67]], 0.035)
    const dawn = kit.halo(sol, '#ffd86a', 4.5, 0, 0, 0, { strength: 0.6, always: true })
    secret('sunfest', fest, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('60:.5 64:.5 67:.5 72:.5 67:.5 72:.5 76:1 74:.5 72:.5 74:.5 76:.5 72:.5 67:.5 72:1 76:.5 74:.5 72:.5 71:.5 72:2', { bpm: 170, voice: 'brass', vol: 0.07 })], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.4 + i * 0.5, () => sound.note(i % 2 ? 40 : 36, { voice: 'wood', dur: 0.12, vol: 0.18 })]), [7, () => { sound.tune('72 76 79 84:3', { bpm: 280, voice: 'glass' }); sparks.burst([0, 1.4, 3.2], { n: 70, colors: ['#ffd23f', '#e0442f', '#5aa0d8', '#ffffff', '#e87fa3'], up: 3, speed: 2, gravity: 2.4, life: 2 }) }]],
      play(t) {
        const go = ramp(t, 1.2, 6.3), x = lerp(-4.25, -0.1, go), here = 1 - ramp(t, 9.2, 9.6), walk = go > 0 && go < 1
        prince.g.position.set(t > 9.6 ? -4.25 : x, (t > 9.6 ? 0 : arch(x) - 0.02) + 0.02, t > 9.6 ? BZ : BZ - 0.15 * go); prince.g.scale.setScalar(1.5 * (t < 9.6 ? Math.max(0.01, here) : ramp(t, 9.6, 10) || 0.01)); if (t === 0) prince.g.scale.setScalar(1.5)
        prince.g.rotation.y = lerp(0.5, walk ? 1.35 : 0.1, hold(t, 0.8, 1.2, 9.3, 9.6)); prince.walk(t * 10, walk ? 0.7 : 0)
        const lift = hold(t, 6.6, 7, 9, 9.3); prince.armL.rotation.x = prince.armR.rotation.x = lift > 0.01 ? -2.9 * lift : prince.armL.rotation.x; if (lift > 0.01) prince.armR.rotation.x = -2.9 * lift
        child.visible = lift > 0.05; child.scale.setScalar(Math.max(0.01, pop(lift)))
        revel.forEach((g, i) => { const k = ramp(t, 1.5 + i * 0.1, 6.2 + i * 0.12), px = lerp(-4.9 - i * 0.5, -0.75 + (i % 3) * 0.72, k); g.visible = t > 0.5; g.position.set(px, Math.max(arch(px), up(px, BZ)) + 0.12 * Math.abs(Math.sin(t * 7 + i * 1.3)), lerp(BZ + (i % 2 ? 0.14 : -0.14), i < 3 ? 2.85 : 3.95, k)); g.rotation.y = lerp(1.3, 0.2 + 0.7 * Math.sin(t * 5 + i), ramp(t, 6, 6.6)); g.scale.setScalar(Math.max(0.01, 1.1 * pop(part(t, 0.5 + i * 0.08, 0.8 + i * 0.08)) * here)) })
        const r = ramp(t, 1, 6.6) * (1 - ramp(t, 9, 9.9)); sol.visible = r > 0.01; sol.position.y = lerp(0.2, 3.7, r); sol.rotation.z = 0.12 * Math.sin(t * 2.4); dawn.material.opacity = 0.6 * r
      },
      idle(t) { prince.armR.rotation.z = 2.2 + 0.4 * Math.sin(t * 5); prince.g.position.y = 0.02 + 0.05 * Math.abs(Math.sin(t * 2.5)); prince.armL.rotation.set(0, 0, 0) },
      focus: 0.32, look: [-2.6, 1.9, 2.6], photo: 7.4,
    })

    // ---------- Heddal stave church, and the stranger who built it ----------
    const heddal = kit.live(root, -2.1, 0.02, 9.3); heddal.rotation.y = 0.3; heddal.scale.setScalar(0.94)
    const tar = '#94603a', shingle = '#5f4133', gable = (p: T.Object3D, w: number, d: number, h: number, y: number, rise: number, x = 0, z = 0) => { kit.box(p, tar, w, h, d, x, y, z); kit.cut(p, tar, [[-d / 2, 0], [d / 2, 0], [0, rise]], w, x, y + h, z).rotation.y = Math.PI / 2; const a = Math.atan2(rise, d / 2), l = Math.hypot(rise, d / 2) + 0.12; for (const s of [-1, 1]) { const r = kit.box(p, shingle, w + 0.14, 0.05, l, x, y + h + rise / 2, z + (s * d) / 4 + s * 0.03); r.rotation.x = s * a; const f = kit.box(p, snow, w + 0.1, 0.03, l * 0.5, x, y + h + rise * 0.72 + 0.06, z + s * d * 0.14); f.rotation.x = s * a } }
    const pillar = kit.live(heddal, -0.75, 0, 1.12); kit.disk(pillar, '#8a5a36', 0.085, 0.95, 0, 0, 0, 0.075, 10); kit.disk(pillar, shingle, 0.12, 0.07, 0, 0.95, 0)
    const floors = [0, 1, 2].map(() => kit.live(heddal))
    { const [a, b, c] = floors
      kit.box(a, '#8b8f9c', 2.5, 0.08, 1.7); gable(a, 2.35, 1.55, 0.5, 0.06, 0.3); gable(a, 0.5, 0.75, 0.6, 0.06, 0.4, 1.3); kit.box(a, '#2b1c16', 0.03, 0.42, 0.24, 1.56, 0.08, 0); for (let i = 0; i < 6; i++) kit.box(a, '#3b261b', 0.05, 0.36, 0.03, -0.9 + i * 0.36, 0.12, 0.78)
      gable(b, 1.75, 0.95, 0.5, 0.72, 0.55); kit.disk(b, tar, 0.34, 0.55, -1.12, 0.6, 0, 0.34, 10); kit.cone(b, shingle, 0.42, 0.45, -1.12, 1.15, 0, 10)
      for (const [x, y, s] of [[0, 1.6, 1.15], [0.62, 1.45, 0.75], [-0.85, 1.4, 0.75]]) { kit.box(c, tar, 0.42 * s, 0.42 * s, 0.42 * s, x, y, 0); const r = kit.cone(c, shingle, 0.38 * s, 0.38 * s, x, y + 0.42 * s, 0, 4); r.rotation.y = Math.PI / 4; kit.box(c, tar, 0.24 * s, 0.28 * s, 0.24 * s, x, y + 0.68 * s, 0); kit.cone(c, shingle, 0.24 * s, 0.7 * s, x, y + 0.95 * s, 0, 8); kit.ball(c, '#e2b04a', 0.035, x, y + 1.68 * s, 0) }
      for (const s of [-1, 1]) kit.tube(c, shingle, [[s * 0.8, 1.7, 0], [s * 1.02, 1.9, 0], [s * 1.12, 2.08, 0], [s * 1.02, 2.12, 0]], 0.035) }
    kit.halo(heddal, '#ffc766', 2.6, 1.4, 0.5, 0.3, { strength: 0.4 })
    const troll = kit.live(heddal), moss = '#7d8b6e', inner = kit.live(troll); kit.ball(inner, moss, 0.5, 0, 0.62, 0, 0.55, 0.42); kit.ball(inner, '#8d6a4a', 0.44, 0, 0.45, 0.06, 0.3, 0.4)
    const mug = kit.live(inner, 0, 1.15, 0.05); kit.ball(mug, moss, 0.38, 0, 0.2, 0, 0.36, 0.33); kit.ball(mug, '#97a583', 0.13, 0, 0.14, 0.42, 0.12, 0.2); for (const s of [-1, 1]) { kit.ball(mug, '#fff6d8', 0.085, s * 0.15, 0.3, 0.27); kit.ball(mug, '#241d2b', 0.04, s * 0.15, 0.3, 0.345); kit.ball(mug, moss, 0.13, s * 0.42, 0.22, 0, 0.17, 0.05); kit.ball(inner, moss, 0.17, s * 0.22, 0.1, 0.12, 0.13, 0.24) } for (let i = 0; i < 5; i++) kit.cone(mug, '#4d5a40', 0.07, 0.25, -0.2 + i * 0.1, 0.48, -0.03, 5).rotation.z = (2 - i) * 0.25; kit.rod(mug, '#3b2a26', [-0.13, 0, 0.32], [0.13, 0, 0.32], 0.022)
    const paws = [-1, 1].map((s) => { const a = kit.live(inner, s * 0.42, 0.95, 0.05); kit.rod(a, moss, [0, 0, 0], [s * 0.14, -0.5, 0.12], 0.11); kit.ball(a, moss, 0.14, s * 0.15, -0.54, 0.14); return a })
    const raud = kit.person(heddal, -1.75, 0, 1.15, { coat: '#c8372d', hat: '#33405a', size: 1.45, turn: 0.9 }), cry = kit.live(heddal, -1.65, 1.35, 1.2); { const b = kit.sign(cry, 'FINN!', 0.42); b.rotation.y = -0.4; kit.sign(cry, 'FINN!', 0.42, 0, 0, -0.02).rotation.y = -0.4 + Math.PI }
    const hide = v3(-1.95, 0.08, -0.8), work = v3(0.2, 0, 1.45), post = v3(0.15, 0, 1.4)
    act('finn', heddal, {
      seconds: 10.5,
      cues: [[0.3, () => sound.glide(70, 100, { dur: 0.6, type: 'sawtooth', vol: 0.12 })], ...[1.9, 2.9, 3.9].map((s, i): [number, () => void] => [s, () => { sound.note(38 + i * 5, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 400, to: 150, dur: 0.3, vol: 0.2 }); sparks.burst(heddal.localToWorld(v3(0, 0.3 + i * 0.6, 0.6)), { n: 18, colors: ['#c98a4a', '#8a5a36', '#ffffff'] }) }]), [5.9, () => { sound.tune('72 79:2', { bpm: 260, voice: 'brass', vol: 0.12 }) }], [6.5, () => sound.glide(150, 60, { dur: 0.9, type: 'sawtooth', vol: 0.16 })], ...[7, 7.6, 8.2, 8.8].map((s): [number, () => void] => [s, () => sound.note(67, { dur: 1, vol: 0.14 })])],
      play(t) {
        // Three days, three floors.
        floors.forEach((f, i) => { const a = 1.5 + i, k = part(t, a, a + 0.4), gone = t > 0.2 && t < a; f.visible = !gone; f.position.y = t > 0.2 && k < 1 ? 2.4 * (1 - k * k) : 0; f.scale.y = 1 - 0.12 * Math.max(0, boing(t, a + 0.4, 18, 6)) })
        const out = ramp(t, 0.2, 1), side = ramp(t, 4.4, 4.9), flee = ramp(t, 7, 8.7)
        troll.position.copy(hide).lerp(work, out).lerp(post, side); troll.visible = t < 8.7 || t > 9.7
        if (flee > 0) { troll.position.lerpVectors(post, v3(2.6, 0, 1.5), Math.min(1, flee)); }
        if (t > 9.7) { troll.position.copy(hide) }
        troll.scale.setScalar(t > 9.7 ? ramp(t, 9.7, 10.3) || 0.01 : 1 - 0.75 * ramp(t, 7.8, 8.7)); troll.rotation.y = lerp(0.3, lerp(0, -0.6, side), out) + (t < 9.7 ? 1 : 0) * 2 * ramp(t, 6.9, 7.2)
        const heave = [2, 3, 4].reduce((s, a) => s + hold(t, a - 0.7, a - 0.3, a - 0.1, a + 0.2), 0), ears = hold(t, 6.7, 7, 8.6, 8.7), push = hold(t, 4.8, 5.1, 6, 6.3)
        paws.forEach((p, i) => { p.rotation.x = -2.7 * heave - 1.4 * push; p.rotation.z = (i ? 1 : -1) * 2.7 * ears }); inner.position.y = 0.1 * heave + 0.12 * (flee > 0 && flee < 1 ? Math.abs(Math.sin(t * 12)) : 0); mug.rotation.y = -0.9 * hold(t, 6, 6.2, 6.7, 6.9); mug.rotation.z = 0.1 * Math.sin(t * 30) * hold(t, 6.4, 6.5, 6.9, 7)
        pillar.visible = !(t > 0.2 && t < 1.9); pillar.rotation.z = 0.3 * hold(t, 1.9, 2, 8.8, 9)
        raud.g.visible = t > 4.6 && t < 10.1; raud.armR.rotation.x = -1.6 * hold(t, 5.4, 5.7, 6.9, 7.2); const joy = hold(t, 7.3, 7.6, 9.6, 10); raud.armL.rotation.z = -2.6 * joy; raud.armR.rotation.z = 2.6 * joy; raud.g.position.y = 0.15 * joy * Math.abs(Math.sin(t * 9))
        cry.visible = t > 5.8 && t < 7.4; cry.scale.setScalar(Math.max(0.01, pop(part(t, 5.8, 6.1)) * 1.1))
      },
      idle(t) { troll.position.copy(hide); troll.position.x -= 0.22 * Math.max(0, Math.sin(t * 0.8)); inner.rotation.z = 0.2 * Math.max(0, Math.sin(t * 0.8)) },
      focus: 0.28, look: [-0.2, 1.2, 0.8], photo: 6.2,
    })

    // ---------- the rose painter ----------
    const farm = kit.live(root, 10, 0.02, 8.7); farm.rotation.y = -0.2
    for (const x of [-0.5, 0.5]) for (const z of [-0.35, 0.35]) kit.cone(farm, '#8b8f9c', 0.11, 0.26, x, 0, z, 8)
    kit.box(farm, '#8a5a36', 1.25, 0.6, 0.95, 0, 0.24, 0); kit.box(farm, '#7a4e2f', 1.6, 0.5, 1.2, 0, 0.84, 0); kit.cut(farm, '#7a4e2f', [[-0.8, 0], [0.8, 0], [0, 0.55]], 1.2, 0, 1.34, 0)
    for (const s of [-1, 1]) { const r = kit.box(farm, snow, 1.12, 0.09, 1.42, s * 0.44, 1.6, 0); r.rotation.z = -s * 0.6 }
    kit.box(farm, '#2f5f7a', 0.36, 0.5, 0.05, 0, 0.27, 0.47)
    const rose = (p: T.Object3D, x: number, y: number, z: number, s: number, c: string) => { const g = kit.live(p, x, y, z); for (let i = 0; i < 6; i++) kit.ball(g, c, 0.085 * s, Math.cos((i / 6) * TAU) * 0.1 * s, Math.sin((i / 6) * TAU) * 0.1 * s, 0, 0.085 * s, 0.03); kit.ball(g, '#ffd24a', 0.07 * s, 0, 0, 0.025, 0.07 * s, 0.03); for (const k of [-1, 1]) kit.tube(g, '#6fbf8a', [[k * 0.14 * s, -0.04 * s, 0], [k * 0.27 * s, -0.12 * s, 0.01], [k * 0.33 * s, 0.03 * s, 0.01], [k * 0.24 * s, 0.08 * s, 0.01]], 0.022 * s); return g }
    rose(farm, 0, 0.52, 0.51, 0.75, '#d8372d') // the one that was ordered
    const blooms = ([[-0.5, 1.08, 0.62, 1, '#d8372d', 1.1], [0.02, 1.1, 0.62, 1.15, '#f0b13a', 1.7], [0.53, 1.08, 0.62, 1, '#5aa0d8', 2.3], [0, 1.56, 0.62, 1, '#e87fa3', 2.9], [-0.42, 0.52, 0.5, 0.8, '#f0b13a', 3.4], [0.42, 0.52, 0.5, 0.8, '#d8372d', 3.8]] as [number, number, number, number, string, number][]).map(([x, y, z, s, c, a]) => ({ g: rose(farm, x, y, z, s, c), a, x, y }))
    const artist = kit.person(farm, 0.62, 0, 0.95, { coat: '#3f5f8a', trousers: '#5b4a44', hat: '#c8372d', size: 1.35, turn: Math.PI + 0.5 }); { const b = kit.live(artist.armR); kit.rod(b, '#e6d3a4', [0.02, -0.14, 0], [0.02, -0.34, 0.03], 0.014); kit.ball(b, '#d8372d', 0.028, 0.02, -0.35, 0.03, 0.045) } kit.disk(farm, '#c98a4a', 0.1, 0.13, 0.9, 0, 1.15)
    const cow = kit.live(farm, -0.75, 0, 1.45), hide2 = '#a4522d'; kit.ball(cow, hide2, 0.4, 0, 0.55, 0, 0.25, 0.23); for (const x of [-0.24, 0.24]) for (const z of [-0.12, 0.12]) kit.rod(cow, hide2, [x, 0.45, z], [x, 0, z], 0.05); kit.ball(cow, '#f0a9a0', 0.11, -0.12, 0.33, 0, 0.09); kit.ball(cow, '#fbf5ea', 0.2, 0.05, 0.56, 0, 0.19, 0.238); kit.tube(cow, hide2, [[-0.38, 0.65, 0], [-0.5, 0.5, 0], [-0.48, 0.25, 0]], 0.022); kit.ball(cow, '#fbf5ea', 0.05, -0.48, 0.22, 0)
    const muzzle = kit.live(cow, 0.42, 0.72, 0); kit.ball(muzzle, hide2, 0.17, 0.05, 0.02, 0, 0.13, 0.12); kit.ball(muzzle, '#f0a9a0', 0.085, 0.2, -0.03, 0, 0.07, 0.09); for (const s of [-1, 1]) { kit.ball(muzzle, '#241d2b', 0.022, 0.12, 0.06, s * 0.1); kit.cone(muzzle, '#d9c9a3', 0.028, 0.13, 0, 0.12, s * 0.08, 6).rotation.x = s * 0.5; kit.ball(muzzle, hide2, 0.05, -0.05, 0.06, s * 0.16, 0.03, 0.08) }
    const spots = [[-0.17, 0.6, 1.1, '#d8372d'], [0.18, 0.56, 1, '#5aa0d8']].map(([x, y, s, c], i) => { const g = rose(cow, +x, +y, 0.235, +s, String(c)); return { g, a: 5.6 + i * 0.7 } })
    secret('rose', farm, {
      seconds: 10,
      cues: [...blooms.map(({ a }, i): [number, () => void] => [a, () => { sound.hiss({ from: 1600, to: 2400, dur: 0.16, vol: 0.07 }); sound.note([67, 71, 74, 79, 74, 79][i], { voice: 'wood', dur: 0.25, vol: 0.14 }) }]), [4.6, () => sound.tune('79:.5 78:.5 79:2', { bpm: 260, voice: 'glass', vol: 0.06 })], [5.6, () => sound.note(71, { voice: 'wood' })], [6.3, () => sound.note(76, { voice: 'wood' })], [7.1, () => { sound.glide(230, 150, { dur: 0.9, type: 'sawtooth', vol: 0.09 }) }], [7.6, () => sparks.burst(cow.getWorldPosition(v3(0, 0, 0)).add(v3(0, 1, 0)), { n: 24, colors: ['#d8372d', '#f0b13a', '#5aa0d8', '#e87fa3'] })]],
      play(t) {
        const show = 1 - ramp(t, 9.3, 9.9), pick = blooms.reduce((n, b, i) => (t >= b.a - 0.35 ? i : n), -1), toCow = ramp(t, 4.7, 5.4) * show
        blooms.forEach(({ g, a }) => { const s = pop(part(t, a, a + 0.4)) * show; g.visible = t > a; g.scale.setScalar(Math.max(0.01, s)); g.rotation.z = 1.4 * (1 - ramp(t, a, a + 0.45)) })
        spots.forEach(({ g, a }) => { g.visible = t > a; g.scale.setScalar(Math.max(0.01, pop(part(t, a, a + 0.4)) * show)); g.rotation.z = 1.4 * (1 - ramp(t, a, a + 0.45)) })
        const side = pick < 0 ? 0.62 : t > 9.3 ? 0.62 : lerp(0.62, blooms[pick].x + 0.32, 0.9), busyNow = hold(t, 0.6, 0.9, 4.2, 4.5) + hold(t, 5.4, 5.5, 6.8, 7)
        artist.g.position.set(lerp(lerp(0.62, side, ramp(t, 0.6, 0.9) * show), 0.05, toCow), pick >= 0 && pick < 4 ? 0.16 * hold(t, 0.8, 1, 3.1, 3.4) : 0, lerp(0.95, 1.95, toCow)); artist.g.rotation.y = lerp(Math.PI + 0.5, Math.PI + 1.1, toCow) + 2.4 * hold(t, 7.2, 7.6, 8.9, 9.3)
        artist.armR.rotation.x = -(2.2 + 0.5 * Math.sin(t * 13)) * Math.min(1, busyNow) - 0.3; artist.armL.rotation.z = -1.2 * hold(t, 7.3, 7.6, 8.8, 9.2)
        // The cow has noticed. The cow is, on reflection, rather pleased.
        muzzle.rotation.y = -0.9 * hold(t, 5.8, 6.1, 7.2, 7.5); muzzle.rotation.z = 0.35 * hold(t, 7.4, 7.7, 9, 9.4); cow.position.y = 0.14 * hop(t, 7.5, 7.9) + 0.14 * hop(t, 7.9, 8.3)
      },
      focus: 0.24, look: [-0.05, 0.95, 0.9], photo: 6.8,
    })

    // ---------- the canal that is a staircase ----------
    const lev = [0.1, 0.5, 0.95, 1.4], CX = -4.7, CW = 1.4, CD = 0.95, LKZ = 13.9, blue = '#5aa6c4', stairs = kit.live(root, 0, 0, LKZ), stone = '#a8a29a'
    kit.area(root, kit.water('#24506e', '#6fa6bf'), [[-7.6, 13.4], [-6.4, 12.9], [-5.3, 13.4], [-5.3, 14.4], [-6, 15.6], [-8, 15]], { h: 0.05, rim: R - 0.01 })
    kit.box(root, stone, 1.55, lev[3] - 0.03, CD + 0.36, CX + CW * 3 + 0.02, 0, LKZ - 0.02); kit.box(root, blue, 1.5, 0.05, CD - 0.1, CX + CW * 3, lev[3] - 0.03, LKZ)
    const basins = [0, 1, 2].map((i) => {
      const x = CX - 0.7 + CW * i, mid = x + CW / 2
      kit.box(root, stone, CW, lev[i + 1] + 0.16, 0.2, mid, 0, LKZ - CD / 2 - 0.08); kit.box(root, '#8f8982', CW, Math.max(0.05, lev[i] - 0.06), 0.16, mid, 0, LKZ + CD / 2 + 0.06); kit.box(root, snow, CW, 0.05, 0.22, mid, lev[i + 1] + 0.16, LKZ - CD / 2 - 0.08)
      const w = kit.live(stairs, mid, 0, 0); kit.box(w, blue, CW - 0.06, 1, CD - 0.06)
      return w
    })
    const gates = [0, 1, 2, 3].map((i) => { const g = kit.live(stairs, CX - 0.7 + CW * i, 0, -CD / 2), h = lev[Math.min(3, i + 1)] + 0.12; kit.box(g, '#5b3f2c', 0.09, h, CD, 0, 0, CD / 2); kit.box(g, '#e2b04a', 0.1, 0.07, CD, 0, h - 0.03, CD / 2); return g })
    const victoria = kit.live(stairs), hull = kit.boat(victoria, 0, 0, { color: '#f7f4ec', len: 1.05, cabin: '#f7f4ec' }); kit.box(hull, '#c98a4a', 0.75, 0.03, 0.27, -0.08, 0.115, 0); kit.disk(hull, '#e2b04a', 0.055, 0.32, -0.12, 0.26, 0); kit.disk(hull, '#2b2430', 0.058, 0.07, -0.12, 0.54, 0); kit.rod(hull, '#c98a4a', [0.32, 0.1, 0], [0.32, 0.5, 0], 0.015); { const f = kit.flag(hull, -0.48, 0.05, 0, { h: 0.42 }); f.scale.setScalar(0.8); f.rotation.y = Math.PI }
    const captain = kit.person(hull, 0.2, 0.12, 0, { coat: '#24304a', hat: '#ffffff', size: 0.8, turn: 0.4 })
    const keeper = kit.person(stairs, CX - 0.2, lev[1] + 0.2, -CD / 2 - 0.08, { coat: '#d8573c', hat: '#24304a', size: 1.2, turn: 0.2 })
    act('locks', stairs, {
      seconds: 11,
      cues: [[0.2, () => { sound.note(57, { voice: 'brass', dur: 0.5, vol: 0.12 }); sound.note(64, { voice: 'brass', dur: 0.5, vol: 0.1 }) }], ...[0, 1, 2].flatMap((i): [number, () => void][] => [[0.5 + i * 2.9, () => sound.glide(130, 90, { dur: 0.4, type: 'sawtooth', vol: 0.06 })], [2 + i * 2.9, () => { sound.hiss({ from: 500, to: 1300, dur: 1, vol: 0.14 }); sound.glide(220 + i * 80, 420 + i * 120, { dur: 1, vol: 0.06 }) }]]), [10, () => { sound.tune('57:.6 r:.2 64:1.2', { bpm: 160, voice: 'brass', vol: 0.14 }); sparks.burst([CX + CW * 3, 2.3, LKZ], { n: 34 }) }]],
      play(t) {
        const step = Math.min(2, Math.floor(Math.max(0, t - 0.4) / 2.9)), s = t - 0.4 - step * 2.9, end = 1 - ramp(t, 10.6, 10.95)
        let x = CX - 1.75, y = 0.06
        if (t > 0.4) { const from = CX - 1.75 + (step ? 0.35 : 0) + CW * step + (step ? CW * 0 : 0), to = CX + CW * step; x = lerp(step ? CX + CW * (step - 1) : from, to, ramp(s, 0.35, 1.3)); y = lerp(step ? lev[step] : 0.06, lev[step + 1], ramp(s, 1.6, 2.6)) }
        if (t > 9.1) x = lerp(CX + CW * 2, CX + CW * 3 - 0.1, ramp(t, 9.2, 10.1))
        hull.position.set(x, y + 0.02 * Math.sin(t * 3) * part(t, 0, 0.5), 0); hull.scale.setScalar(t > 10.95 ? 1 : Math.max(0.01, end)); captain.armR.rotation.z = 2.5 * hold(t, 9.8, 10.1, 10.6, 10.9)
        basins.forEach((w, i) => { const a = 0.4 + i * 2.9; w.scale.y = lerp(lev[i], lev[i + 1], ramp(t, a + 1.6, a + 2.6) * (1 - ramp(t, 10.3, 10.95))) })
        gates.forEach((g, i) => { const a = 0.4 + i * 2.9; g.rotation.y = -1.45 * (i < 3 ? hold(t, a, a + 0.35, a + 1.2, a + 1.55) : hold(t, 8.9, 9.25, 10.2, 10.5)) })
        const kx = t > 10.7 ? 0 : 0.4 + step * 2.9; keeper.g.position.set(CX - 0.2 + CW * (t > 0 ? lerp(Math.max(0, step - 1), step, ramp(t, kx, kx + 0.5)) : 0) * (1 - ramp(t, 10.5, 10.9)), lerp(lev[Math.max(1, step)], lev[step + 1], ramp(s, 0, 0.5)) + 0.2, -CD / 2 - 0.08)
        if (t === 0) keeper.g.position.set(CX - 0.2, lev[1] + 0.2, -CD / 2 - 0.08)
        const crank = hold(s, 1.5, 1.7, 2.5, 2.7) * (t > 0.4 && t < 9.2 ? 1 : 0); keeper.armL.rotation.x = keeper.armR.rotation.x = -1.4 * crank + 0.5 * crank * Math.sin(t * 14)
      },
      focus: 0.28, look: [CX + 1.3, 0.9, 0], photo: 5.6,
    })

    // ---------- the lake, and the ferry Hydro ----------
    kit.box(root, '#8a6a4c', 0.5, 0.1, 1.2, 1.19, 0.08, 11.05)
    const lake = kit.live(root), ferry = kit.boat(lake, 0, 0, { color: '#2b303c', len: 2.1, cabin: '' }), home = v3(6, 0.08, 12.4)
    kit.box(ferry, '#7d6a55', 1.5, 0.04, 0.6, -0.25, 0.29, 0); kit.box(ferry, '#8a4a38', 0.62, 0.24, 0.2, -0.55, 0.32, 0); kit.box(ferry, '#f2efe8', 0.55, 0.3, 0.62, 0.22, 0.3, 0); kit.box(ferry, kit.window, 0.56, 0.1, 0.63, 0.22, 0.42, 0); for (const s of [-1, 1]) { kit.disk(ferry, '#2b303c', 0.075, 0.5, 0.14, 0.58, s * 0.19); kit.disk(ferry, '#d9d2c4', 0.08, 0.07, 0.14, 0.9, s * 0.19) }
    const fog = [0, 1, 2, 3].map((i) => kit.cloud(lake, home.x - 0.9 + (i - 1.5) * 0.85, 0.3, home.z + 0.25 + (i % 2) * 0.35, 1, '#dfe8f0'))
    const lights = Array.from({ length: 18 }, (_, i) => { const a = i * 2.4, r = 0.32 * Math.sqrt(i + 0.6), g = kit.live(lake, home.x - 0.9 + Math.cos(a) * r * 1.25, 0.07, home.z + 0.1 + Math.sin(a) * r * 0.75); kit.disk(g, '#f4ead6', 0.075, 0.12); kit.ball(g, kit.lit('#ffc65a'), 0.045, 0, 0.17, 0, 0.07); return g })
    const glowing = kit.halo(lake, '#ffb85c', 4, home.x - 0.9, 0.4, home.z + 0.2, { strength: 0.4, always: true })
    act('tinnsjo', lake, {
      seconds: 11, solo: true, // people died here
      cues: [[0.3, () => sound.note(45, { voice: 'organ', dur: 1.6, vol: 0.07 })], ...[3.8, 5.8, 7.8].map((s): [number, () => void] => [s, () => sound.note(55, { dur: 2.4, vol: 0.14 })])],
      play(t) {
        // She sails into the mist. When it lifts there are eighteen lights on the water, one for each person.
        const back = ramp(t, 10, 11), out = ramp(t, 0.3, 3); ferry.position.set(home.x - (t < 9.9 ? 0.9 * out : 0), home.y, home.z); ferry.rotation.y = Math.PI // down the lake, to the south
        ferry.visible = t < 3.5 || t > 10; ferry.scale.setScalar(t > 10 ? Math.max(0.01, back) : 1)
        const mist = hold(t, 1.9, 3.3, 3.9, 5); fog.forEach((c, i) => { c.visible = mist > 0.02; c.scale.setScalar(Math.max(0.01, mist * 1.25)); c.position.y = 0.25 + 0.1 * Math.sin(t + i) })
        lights.forEach((g, i) => { const s = hold(t, 3.9 + i * 0.07, 4.4 + i * 0.07, 9.2, 10); g.visible = s > 0.02; g.scale.setScalar(Math.max(0.01, 1.2 * s)); g.position.y = 0.07 + 0.015 * Math.sin(t * 1.7 + i) }); glowing.material.opacity = 0.4 * hold(t, 4.2, 5.4, 9.2, 10); glowing.visible = t > 4
      },
      focus: 0.33, look: [home.x - 0.8, 0.3, home.z],
    })
    for (const [x, y, z, s] of [[11.6, 9, -6, 0.9], [3, 9.8, -12, 0.8]]) { const c = kit.cloud(root, x, y, z, s, '#fff3e0'); every((t) => (c.position.x = x + 0.5 * Math.sin(t * 0.12 + z))) }

    // ---------- Rjukanbanen, and the train that went by boat ----------
    {
      const bed = line.getSpacedPoints(26).map((p): [number, number] => [p.x, p.z])
      kit.path(root, '#9aa0ab', bed, 0.42, { y: 0.045 })
      for (let i = 0; i < 40; i++) { const k = (i + 0.5) / 40, p = line.getPointAt(k), d = line.getTangentAt(k); kit.box(root, '#5a4535', 0.06, 0.025, 0.34, p.x, p.z > 10.45 ? 0.18 : 0.045, p.z).rotation.y = -Math.atan2(d.z, d.x) }
      for (const o of [-0.1, 0.1]) kit.tube(root, '#4a4f5a', Array.from({ length: 26 }, (_, i) => { const p = line.getPointAt(i / 25), d = line.getTangentAt(i / 25); return [p.x - d.z * o, p.z > 10.45 ? 0.215 : 0.085, p.z + d.x * o] as [number, number, number] }), 0.014)
      kit.box(root, '#b8433a', 0.34, 0.16, 0.08, -1.57, 0, 4.05).rotation.y = 0.42
      // The iron bridge over the Måna.
      const bridge = kit.group(root, 0.3, 0.03, 7.85); bridge.rotation.y = 0.17; kit.box(bridge, '#8b8f9c', 0.5, 0.035, 1.75)
      for (const s of [-0.26, 0.26]) { kit.tube(bridge, '#7c3b34', [[s, 0.05, -0.87], [s, 0.3, -0.4], [s, 0.36, 0], [s, 0.3, 0.4], [s, 0.05, 0.87]], 0.028); for (const z of [-0.5, -0.25, 0, 0.25, 0.5]) kit.box(bridge, '#7c3b34', 0.03, 0.34 - 0.3 * z * z, 0.03, s, 0, z) }
    }
    const works = kit.live(root), loco = kit.live(works), tanks = [0, 1].map(() => kit.live(works)), RIDE = (z: number) => lerp(0.07, 0.2, ramp(z, 10.1, 10.6))
    kit.box(loco, '#3f6b4f', 0.62, 0.2, 0.26, 0, 0.06, 0); kit.box(loco, '#3f6b4f', 0.3, 0.2, 0.25, 0, 0.24, 0); kit.box(loco, kit.window, 0.31, 0.09, 0.26, 0, 0.3, 0); kit.box(loco, '#d9d2c4', 0.36, 0.035, 0.28, 0, 0.44, 0); kit.rod(loco, '#2b2430', [-0.08, 0.47, 0], [0.04, 0.62, 0], 0.01); kit.rod(loco, '#2b2430', [0.04, 0.62, -0.1], [0.04, 0.62, 0.1], 0.012)
    for (const g of tanks) { kit.box(g, '#2b303c', 0.54, 0.05, 0.24, 0, 0.06, 0); kit.rod(g, '#d9d2c4', [-0.24, 0.23, 0], [0.24, 0.23, 0], 0.12); kit.box(g, '#8a4a38', 0.05, 0.25, 0.25, 0, 0.11, 0); kit.disk(g, '#8a8f9c', 0.04, 0.05, 0, 0.34, 0) }
    const seat = (g: T.Object3D, k: number) => { const u = Math.min(0.995, Math.max(0.005, k)), p = line.getPointAt(u), d = line.getTangentAt(u); g.position.set(p.x, RIDE(p.z), p.z); g.rotation.y = -Math.atan2(d.z, d.x) }
    /** `k` is where the first wagon is. The engine pushes from behind, so that the wagons can roll on board. */
    const couple = (k: number) => { seat(tanks[0], k); seat(tanks[1], k - 0.62 / LEN); seat(loco, k - 1.28 / LEN) }
    const steamer = kit.live(works), hold3 = v3(1.2, 0.08, 12)
    { const b = kit.boat(steamer, 0, 0, { color: '#20242e', len: 2, cabin: '' }); b.rotation.y = Math.PI / 2; kit.box(b, '#7d6a55', 1.45, 0.05, 0.58, -0.22, 0.27, 0); for (const u of [-0.7, 0, 0.45]) for (const q of [-0.25, 0.25]) kit.rod(b, '#f2efe8', [u - 0.1, 0.3, q], [u - 0.1, 0.72, q], 0.022); kit.box(b, '#f2efe8', 0.42, 0.2, 0.62, -0.3, 0.7, 0); kit.box(b, kit.window, 0.43, 0.08, 0.63, -0.3, 0.76, 0); kit.disk(b, '#c8372d', 0.08, 0.36, -0.3, 0.9, 0); kit.disk(b, '#20242e', 0.085, 0.08, -0.3, 1.22, 0) }
    const signaller = kit.person(works, 0.35, 0.03, 10.3,{ coat: '#24304a', hat: '#c8372d', size: 1.25, turn: 0.6 }); kit.box(signaller.armR, '#3f8a4a', 0.16, 0.14, 0.015, 0.1, -0.24, 0.02)
    let shunt = 0
    act('banen', works, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('76:.4 76:.4', { bpm: 240, voice: 'brass', vol: 0.08 })], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.6 + i * 0.3, () => sound.note(45 + (i % 2) * 4, { voice: 'wood', dur: 0.08, vol: 0.11 })]), [2.6, () => sound.note(43, { voice: 'brass', dur: 1.1, vol: 0.11 })], [5.9, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sparks.burst([1.2, 0.5, 12.3], { n: 14, colors: ['#ffffff', '#ffe25a'], up: 1.2 }) }], [7.2, () => { sound.note(43, { voice: 'brass', dur: 1.3, vol: 0.12 }); sound.hiss({ from: 700, to: 300, dur: 1.6, vol: 0.1 }) }]],
      play(t) {
        const come = ramp(t, 1.6, 4.4), go = ramp(t, 7.1, 9.6), roll = ramp(t, 4.6, 5.9)
        steamer.visible = t > 1.5 && go < 1; steamer.position.set(hold3.x + 2.2 * go * go + 1.6 * (1 - come), hold3.y + 0.015 * Math.sin(t * 3), lerp(14.6, 12.7, come) + 1.6 * go); steamer.scale.setScalar(Math.max(0.01, Math.min(1, come * 5, (1 - go) * 5)))
        if (t > 0) {
          const k = lerp(0.42, 0.93, ramp(t, 0.3, 4)); couple(k)
          // The front wagon rolls on board and sails away. A new one is waiting next time.
          if (roll > 0 && t < 10) { tanks[0].position.set(steamer.position.x, lerp(0.2, 0.42, ramp(t, 4.6, 5.2)), lerp(line.getPointAt(0.93).z, steamer.position.z + 0.45, roll)); tanks[0].rotation.y = -Math.PI / 2; tanks[0].visible = go < 0.85 }
          else tanks[0].visible = true
          if (t > 10) { shunt = 0; couple(lerp(0.93, 0.42, ramp(t, 10, 11))) }
        } else { tanks[0].visible = true; couple(0.42) }
        signaller.armR.rotation.x = -2.4 * hold(t, 0.3, 0.7, 1.4, 1.8) - 2.4 * hold(t, 6.4, 6.8, 9, 9.6); signaller.armR.rotation.z = 0.5 * Math.sin(t * 9) * (hold(t, 0.3, 0.7, 1.4, 1.8) + hold(t, 6.4, 6.8, 9, 9.6))
      },
      idle(_, dt) { shunt += dt * 0.16; couple(0.57 - 0.15 * Math.cos(shunt)) },
      focus: 0.2, look: [1.4, 0.4, 10.6],
    })

    // ---------- Rjukanfossen, and Mari and Øystein ----------
    const PX = 2.5, PZ = -13.35, tryst = kit.live(root), pine = on(PX, PZ, -0.08)
    kit.tube(root, '#7a4f38', [[pine.x, pine.y, pine.z], [pine.x + 0.08, pine.y + 0.6, pine.z], [pine.x - 0.08, pine.y + 1.25, pine.z]], 0.06)
    for (const [a, b, c, r] of [[-0.3, 1.2, 0, 0.3], [0.22, 1.38, 0.05, 0.34], [-0.08, 1.66, 0, 0.3], [0.42, 1.05, 0, 0.2]]) { kit.ball(root, '#3d6b50', r, pine.x + a, pine.y + b, pine.z + c, r * 0.5, r * 0.8); kit.ball(root, snow, r * 0.8, pine.x + a, pine.y + b + r * 0.26, pine.z + c, r * 0.32, r * 0.62) }
    const spotM = on(PX - 0.75, PZ + 0.5, 0.02), spotO = on(PX - 1.3, PZ + 0.55, 0.02), mari = kit.person(tryst, 0, 0, 0, { coat: '#b8322e', hair: '#e0b04a', size: 1.75 }), oystein = kit.person(tryst, 0, 0, 0, { coat: '#3f5f8a', hat: '#24304a', size: 1.8 })
    kit.cone(mari.g, '#33405a', 0.16, 0.26, 0, 0, 0)
    const lanterns = [mari, oystein].map((p) => { const g = kit.live(p.armL, -0.03, -0.24, 0.03); kit.box(g, kit.lit('#ffd27a'), 0.07, 0.1, 0.07); kit.halo(g, '#ffc766', 1.1, 0, 0.05, 0, { always: true, strength: 0.7 }); return g })
    const heart = kit.live(tryst, (spotM.x + spotO.x) / 2, spotM.y + 1.35, spotM.z); for (const q of [-1, 1]) { kit.ball(heart, kit.lit('#ff6a7a'), 0.13, q * 0.09, 0.08, 0, 0.13, 0.07); kit.rod(heart, kit.lit('#ff6a7a'), [q * 0.12, 0.03, 0], [0, -0.17, 0], 0.075) }
    const spray = [0, 1, 2, 3, 4].map((i) => kit.cloud(tryst, FALL + (i - 2) * 0.6, 3, -12.3, 0.6, i % 2 ? '#dfeaf2' : '#c5d5e4')), souls = [0, 1].map((i) => { const g = kit.live(tryst); kit.ball(g, kit.lit(i ? '#ffe9b8' : '#ffd27a'), 0.09); kit.halo(g, '#ffd9a0', 1.6, 0, 0, 0, { always: true, strength: 0.7 }); return g })
    const gaze = kit.live(tryst)
    act('fossen', tryst, {
      seconds: 12, solo: true, // Vemork takes the water away
      cues: [[0.3, () => sound.hiss({ from: 600, to: 800, dur: 3, vol: 0.09 })], [1.2, () => sound.tune('64:1 67:1 71:1 69:2', { bpm: 130, voice: 'glass', vol: 0.08 })], [3.1, () => sound.tune('72:.5 76:1', { bpm: 200, voice: 'glass', vol: 0.09 })], [5.3, () => { sound.hiss({ from: 300, to: 1300, dur: 2.2, vol: 0.2 }); sound.note(33, { voice: 'organ', dur: 2, vol: 0.09 }) }], [8.6, () => sound.tune('64:1 67:1 71:1 76:3', { bpm: 110, voice: 'glass', vol: 0.08 })]],
      play(t) {
        // They meet by lantern light. Then the storm comes, and when it clears only the two lights are left, rising in the spray.
        const come = ramp(t, 0.3, 2.6), storm = hold(t, 5, 6, 7.4, 8.4); tryst.visible = t > 0
        const from = on(PX + 1.3, PZ + 0.5, 0.02), far = on(-1.6, PZ + 0.75, 0.02), here = t < 6.6
        mari.g.visible = oystein.g.visible = here
        const mx = lerp(from.x, spotM.x, come), ox = lerp(far.x, spotO.x, ramp(t, 0.6, 3))
        mari.g.position.copy(on(mx, spotM.z, 0.02)); oystein.g.position.copy(on(ox, spotO.z, 0.02)); if (ox < 1.8 && ox > 0.35) oystein.g.position.y = Math.max(oystein.g.position.y, 4.35)
        mari.g.rotation.y = -1.2; oystein.g.rotation.y = 1.2; mari.walk(t * 9, come < 1 ? 0.5 : 0); oystein.walk(t * 9, t < 3 ? 0.55 : 0)
        lanterns.forEach((g) => (g.visible = here)); const love = hold(t, 3, 3.4, 5, 5.5); heart.visible = love > 0.02; heart.scale.setScalar(Math.max(0.01, 1.2 * pop(love))); heart.position.y = spotM.y + 1.35 + 0.05 * Math.sin(t * 5)
        spray.forEach((c, i) => { c.visible = storm > 0.02; c.scale.setScalar(Math.max(0.01, storm * (1 + 0.15 * Math.sin(t * 3 + i)))); c.position.set(FALL + (i - 2) * 0.65 + 0.3 * Math.sin(t * 2 + i), 4.6 + 0.35 * Math.sin(i * 2), -12.4) })
        const up2 = ramp(t, 7.4, 11), glow = hold(t, 7.4, 8.2, 11, 11.8); souls.forEach((g, i) => { g.visible = glow > 0.02; g.scale.setScalar(Math.max(0.01, glow * 1.3)); const a = t * 1.3 + i * Math.PI; g.position.set(FALL + 0.45 * Math.cos(a), lerp(1.2, 5.6, up2), -11.7 - 1.1 * up2 + 0.3 * Math.sin(a)) })
        pan(gaze, t, [[0, FALL, 2.7, -12], [0.5, FALL, 2.7, -12], [2.5, spotM.x - 0.25, spotM.y + 0.6, spotM.z], [4.9, spotM.x - 0.25, spotM.y + 0.6, spotM.z], [6.8, FALL, 2.7, -12]])
      },
      // Close to the two of them, and back when the storm comes: now it is only the fall, all of it, and the lights.
      focus: 0.34, look: gaze, walk: [[0, -2, 17, 0.75], [0.5, -2, 17, 0.75], [2.5, -2, 12, 0.42], [4.9, -2, 12, 0.42], [6.8, -3, 15, 0.72], [12, -7, 13, 0.68]], photo: 4,
    })

    // ---------- the leap from the bridge ----------
    const leap = kit.live(root), LXZ: [number, number] = [0.95, vm(1.9, 0.9)[1]], RAIL = 1.48, jumper = kit.person(leap, 0, 0, 0, { coat: '#ff5fa2', trousers: '#2b3150', hat: '#ffd400', size: 1.35, turn: 0.3 }), ties = kit.live(leap), helper = kit.person(leap, LXZ[0] + 0.62, RAIL, LXZ[1], { coat: '#2f8fd0', hat: '#24304a', size: 1.25, turn: -0.9 })
    kit.box(ties, '#ff8a2a', 0.035, 1, 0.035, 0, 0, 0); kit.box(leap, '#c98a4a', 0.4, 0.04, 0.35, LXZ[0], RAIL - 0.05, LXZ[1] + 0.32)
    secret('bungee', leap, {
      seconds: 9.5,
      cues: [...[0.6, 1.2, 1.8].map((s, i): [number, () => void] => [s, () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.2, vol: 0.16 })]), [2.5, () => sound.glide(1200, 260, { dur: 1, vol: 0.12 })], [3.35, () => sparks.burst([LXZ[0], 0.15, LXZ[1] + 0.75], { n: 16, colors: ['#ffffff', '#a9d3e0'], up: 1 })], [3.5, () => sound.glide(260, 900, { dur: 0.7, vol: 0.09 })], [4.8, () => sound.glide(900, 350, { dur: 0.6, vol: 0.07 })], [5.6, () => sound.glide(350, 700, { dur: 0.5, vol: 0.06 })], [7.8, () => sound.tune('72 76 79:2', { bpm: 280, voice: 'brass', vol: 0.08 })]],
      play(t) {
        // Three, two, one. And back up on the elastic, several times.
        const z = LXZ[1] + 0.34, fall = part(t, 2.5, 3.4), low = 0.42, hang = t > 3.4 ? low + 0.75 * Math.exp((3.4 - t) * 0.55) * (1 - Math.cos((t - 3.4) * 4.2)) * 0.62 : lerp(RAIL + 0.7, low, fall * fall), hoist = ramp(t, 7, 7.8), air = t > 2.5 && t < 7.8
        const y = air ? lerp(hang, RAIL + 0.6, hoist) : RAIL
        jumper.g.position.set(LXZ[0], air ? y : RAIL + (t > 0 && t < 2.5 ? 0.03 * Math.abs(Math.sin(t * 12)) : 0), air ? z + 0.42 : z); jumper.g.rotation.set(air ? lerp(Math.PI * Math.min(1, fall * 1.6), 0, hoist) : 0, 0.3, 0)
        const wide2 = air ? 1 : hold(t, 1.8, 2.2, 2.4, 2.5); jumper.armL.rotation.z = -1.7 * wide2 - 0.9 * hold(t, 7.9, 8.1, 9, 9.3); jumper.armR.rotation.z = 1.7 * wide2 + 0.9 * hold(t, 7.9, 8.1, 9, 9.3)
        ties.visible = air; ties.position.set(LXZ[0], y, z + 0.4); ties.scale.y = Math.max(0.05, RAIL + 0.1 - y)
        helper.armR.rotation.x = -1.5 * hold(t, 0.4, 0.6, 2.4, 2.7); helper.armR.rotation.z = 0.3 * Math.sin(t * 10.5) * hold(t, 0.4, 0.6, 2.2, 2.4); helper.head.rotation.x = 0.5 * hold(t, 2.6, 2.8, 6.8, 7.2)
      },
      idle(t) { jumper.head.rotation.x = 0.45 * Math.max(0, Math.sin(t * 0.9)); jumper.legL.rotation.x = 0.12 * Math.sin(t * 9) },
      focus: 0.26, look: [LXZ[0], 1.1, LXZ[1] + 0.3], photo: 3.1,
    })

    // ---------- the flame from Morgedal ----------
    const hearth = kit.live(root), cot = on(-8, -5.5, -0.1), cottage = kit.group(hearth, cot.x, cot.y, cot.z); cottage.rotation.y = 0.45
    kit.box(cottage, '#6b6764', 1.05, 0.5, 0.95, 0, -0.42, 0); kit.house(cottage, '#6e4a33', 0, 0, { w: 0.95, d: 0.85, h: 0.42, y: 0.06, roof: snow, trim: '#8a5a36', pitch: 0.5, chimney: false }); kit.box(cottage, '#8b8f9c', 0.2, 0.42, 0.2, 0.18, 0.62, -0.1)
    const ember = kit.live(cottage, -0.23, 0.08, 0.46); kit.box(ember, kit.lit('#ff9a3d'), 0.2, 0.28, 0.02); kit.halo(ember, '#ff9a3d', 1.5, 0, 0.2, 0.2, { always: true, strength: 0.6 })
    const run = new T.CatmullRomCurve3(([[-7.55, -4.75], [-6.9, -4.7], [-6.6, -3.9], [-5.9, -4], [-5.55, -3.2], [-4.95, -3.3], [-4.7, -2.75]] as [number, number][]).map(([x, z]) => on(x, z)))
    const flames = [0, 1, 2, 3, 4].map((i) => {
      const k = i / 4.2, v = run.getPointAt(k), p = kit.person(hearth, v.x, up(v.x, v.z) + 0.02, v.z, { coat: ['#c8372d', '#f2efe8', '#2f6fb0', '#c8372d', '#f2efe8'][i], trousers: '#24304a', hat: ['#24304a', '#c8372d', '#f2efe8', '#24304a', '#2f6fb0'][i], size: 1.45, turn: 0.9 })
      for (const q of [-1, 1]) { const ski = kit.live(p.g, q * 0.05, 0.01, 0); kit.box(ski, '#d9a35c', 0.05, 0.02, 0.72, 0, 0, 0.05) }
      kit.rod(p.armR, '#8a5a36', [0.03, -0.14, 0], [0.03, -0.14, 0.26], 0.018); const f = kit.live(p.armR, 0.03, -0.14, 0.28); f.rotation.x = Math.PI / 2
      return { p, k, f: fire(kit, f, 0, 0, 0, 0.32, 0.6) }
    })
    const torch = kit.live(hearth)
    secret('flame', hearth, {
      seconds: 10.5,
      cues: [[0.3, () => sound.hiss({ from: 500, to: 1200, dur: 0.9, vol: 0.12 })], ...[1.4, 3.1, 4.8, 6.5].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 2600, to: 1400, dur: 1.2, vol: 0.08 }); sound.note(60 + [0, 4, 7, 12][i], { voice: 'brass', dur: 0.5, vol: 0.08 }) }]), [8.3, () => { sound.tune('60 64 67 72:3', { bpm: 210, voice: 'brass', vol: 0.09 }); sparks.burst(run.getPointAt(0.95).add(v3(0, 1, 0)), { n: 34, colors: ['#ffd24a', '#ff8a2a', '#ffffff'], up: 2.4 }) }]],
      play(t) {
        ember.visible = t > 0.2 && t < 9.8
        flames.forEach(({ p, k, f }, i) => {
          // Each one skis down to the next, and hands the fire over.
          const s = 1.2 + i * 1.7, go = i < 4 ? ramp(t, s, s + 1.6) : 0, home2 = ramp(t, 9.7, 10.3), next = i < 4 ? flames[i + 1].k - 0.045 : k, u = lerp(lerp(k, next, go), k, home2), v = run.getPointAt(u), d = run.getTangentAt(u), moving = go > 0 && go < 1
          p.g.position.set(v.x, up(v.x, v.z) + 0.02, v.z); p.g.rotation.set(0, moving ? Math.atan2(d.x, d.z) : 0.7, moving ? 0.18 * Math.sin(t * 5) : 0)
          // One foot ahead, one knee down: that is the turn that is named after the place.
          p.legL.rotation.x = moving ? -0.7 : 0; p.legR.rotation.x = moving ? 0.8 : 0; if (moving) p.g.position.y -= 0.03
          const has = t > (i ? s - 0.1 : 0.7) && t < (i < 4 ? s + 1.65 : 9.6), all = t > 8.2 && t < 9.6
          p.armR.rotation.x = has || all ? -2.3 : -0.5; p.armL.rotation.z = all ? -2.4 : 0; f.grow(has || all ? 1 : 0, t)
        })
        torch.position.set(-6.1, 2.5, -3.6).lerp(run.getPointAt(0.95 * part(t, 1.6, 7.6)).add(v3(0, 0.1, 0)), hold(t, 0.4, 1.7, 7.4, 8.6))
      },
      idle(t) { ember.visible = true; ember.scale.setScalar(1 + 0.06 * Math.sin(t * 9)); flames[0].p.armR.rotation.x = -0.5 },
      // The camera goes down the hill with the fire, and sees all five at the end.
      focus: 0.27, look: torch, walk: [[0, 22, 31, 0.95], [0.4, 22, 31, 0.95], [1.7, 22, 26, 0.55], [7.4, 22, 28, 0.55], [8.6, 22, 31, 0.95]], photo: 5.4,
    })

    // ---------- up on Hardangervidda ----------
    // The plateau is empty on purpose, but not quite: wild reindeer, a cabin, and a winter trail marked with canes.
    const hut = on(11.6, 1.6, -0.12); { const g = kit.group(root, hut.x, hut.y, hut.z); g.rotation.y = 0.3; kit.box(g, '#6b6764', 1.05, 0.4, 0.85, 0, -0.3, 0); kit.house(g, '#8c3b2e', 0, 0, { w: 0.95, d: 0.8, h: 0.42, y: 0.08, roof: snow, trim: '#fff8ec' }); kit.flag(g, 0.85, 0.05, 0.1, { h: 1.1 }) }
    const canes: [number, number][] = [[9.6, -6.2], [10.4, -5.2], [11.2, -4], [11.7, -2.6], [11.9, -1.2], [11.9, 0.2]]
    for (const [x, z] of canes) { const p = on(x, z, -0.1); kit.rod(root, '#8a5638', [p.x + 0.35, p.y, p.z], [p.x + 0.4, p.y + 0.62, p.z], 0.018) }
    const trailUp = new T.CatmullRomCurve3(canes.map(([x, z]) => on(x, z))), tourers = ['#e2582f', '#2f6fb0'].map((c, i) => { const p = kit.person(root, 0, 0, 0, { coat: c, trousers: '#24304a', hat: i ? '#ffd400' : '#f2efe8', size: 1.2 }); for (const [l, a] of [[p.legL, p.armL], [p.legR, p.armR]]) { kit.box(l, '#d9a35c', 0.045, 0.015, 0.6, 0, -0.185, 0.04); kit.rod(a, '#4a4c55', [0, -0.14, 0], [0, -0.42, -0.16], 0.008) } return p })
    const herd = Array.from({ length: 6 }, (_, i) => { const g = reindeer(kit, root, 0, 0, 0, { size: 1.15 + 0.25 * dice(i), coat: ['#8a6549', '#a58a70', '#75563f'][i % 3] }); return { g, a: i * 1.05, r: 0.7 + 0.75 * dice(i, 4) } })
    const locals = ['#d8573c', '#5aa0d8', '#4f9a4a'].map((c, i) => kit.person(root, 0, 0, 0, { coat: c, hat: ['#f2efe8', '#e2b04a', '#7a3f35'][i], size: 1.15 })), walks: [[number, number], [number, number]][] = [[[0.35, -7], [0.45, -1.2]], [[0.95, 3.2], [1.35, 5.6]], [[0.8, 4.7], [0.45, 3]]]
    every((t) => {
      tourers.forEach((p, i) => { const w = (t * 0.022 + i * 0.05) % 1, k = w < 0.5 ? w * 2 : 2 - w * 2, v = trailUp.getPointAt(k), d = trailUp.getTangentAt(k); p.g.position.set(v.x, up(v.x, v.z) + 0.02, v.z); p.g.rotation.y = Math.atan2(d.x, d.z) + (w < 0.5 ? 0 : Math.PI); p.walk(t * 5 + i, 0.5) })
      // The herd drifts slowly round its favourite patch. Now and then somebody stops to dig for lichen.
      herd.forEach(({ g, a, r }, i) => { const b = a + t * 0.05, x = 12.1 + Math.cos(b) * r * 1.2, z = -7.2 + Math.sin(b) * r, eat = Math.max(0, Math.sin(t * 0.5 + i * 1.9)); g.position.copy(on(x, z)); g.rotation.y = -b - Math.PI / 2 + 0.4 * Math.sin(i * 3); g.trot(t * 3 + i, 0.18 * (1 - eat)); g.head.position.y = 0.46 - 0.15 * eat; g.head.rotation.z = -0.5 * eat })
      locals.forEach((p, i) => { const [a, b] = walks[i], w = (t * 0.045 + i * 0.3) % 1, k = w < 0.5 ? w * 2 : 2 - w * 2; p.g.position.set(lerp(a[0], b[0], k), 0.03, lerp(a[1], b[1], k)); p.g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) + (w < 0.5 ? 0 : Math.PI); p.walk(t * 7 + i, 0.5); p.g.visible = i === 0 || !revel[0].visible })
    })
  },
})
