// What makes a place feel like itself besides its own scene: how you arrive, what a find sounds like, what hangs and floats
// below, how the evening comes, and what happens to whoever just sits and looks. A place says so in its `touches.ts`, and
// leaves out what it has no good idea for. Then it is as it is everywhere.
import * as T from 'three'
import type { Arrival } from '@/ui/arrivals'
import { TAU, dice, hold } from './ease'
import type { Instrument } from './instruments'
import type { Kit, P3, Paint } from './kit'
import type { SceneDef } from '@/core/types'
import type { World3D } from './world'

/** What a scene gets, and what is easier to ask than to look up once everything stands. */
export interface Corner extends World3D {
  /** The side of the rock under the island: `turn` degrees clockwise from the front of the opening view, `deep` from 0 (the rim) to 1 (the tip). Objects in it face outwards (+z), and up is up. */
  flank(turn: number, deep: number, out?: number): T.Group
  /** How high the ground is at (x, z), with whatever stands there: a roof, a tree, a hill. */
  top(x: number, z: number): number
  /** Whether that is water. */
  wet(x: number, z: number): boolean
  /** Whether a spot is in the picture when somebody arrives, on a wide screen, with nothing in front of it. */
  seen(x: number, y: number, z: number): boolean
  /** How far the island reaches, with the grey land around it. */
  reach: number
  /** How much bigger than life visitors have to be to be noticed: large maps are seen from further away. */
  big: number
  /** Where the audience is: degrees, as `yaw` in the view of the scene. */
  front: number
}
/** One small thing that happens when nobody has touched anything for a while. Not a find, and never counted. */
export interface Pause {
  seconds: number
  /** Like the play of a secret: depends on `t` alone, and 0 is before and after. Hide what comes from elsewhere. */
  play(t: number): void
  cues?: [at: number, run: () => void][]
}
export interface Touches {
  /** How the map comes into view. Counts for the places inside too, unless this is a country. */
  arrival?: Arrival
  /** What the tune of a find is played on. Counts for the places inside too, unless this is a country. */
  found?: Instrument
  /** The colour of the clouds below, or false for none. */
  clouds?: string | false
  /** Another sky between day and night, zenith and horizon, and how long it takes. */
  dusk?: { sky: [string, string]; seconds?: number }
  /** What is in the rock under the island. Where there is something, the map can be tilted until you see it from below. */
  under?(corner: Corner): void
  /** Around the island and below it, and the lights of the evening. Built after the scene, so everything stands. */
  build?(corner: Corner): void
  wait?(corner: Corner): Pause
}
export const defineTouches = (touches: Touches) => touches

/** The scene seen from straight above: how high it is at a spot, and whether that is water. A ray through every triangle took seconds in a large place, so they are sorted into squares first. */
function plan(solid: T.Object3D) {
  const SIDE = 0.5, squares = new Map<number, number[]>(), points: number[] = [], wet: boolean[] = [], key = (i: number, j: number) => (i + 500) * 1000 + j + 500, seen = new Map<string, [number, boolean]>()
  const p = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
  solid.traverseVisible((o) => {
    if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh || (o.material as T.Material).transparent) return
    const { index, attributes: { position } } = o.geometry as T.BufferGeometry, mat = o.material as T.Material, water = !!mat.userData.water, turned = Math.sign(o.matrixWorld.determinant())
    for (let i = 0, n = index?.count ?? position.count; i < n; i += 3) {
      p.forEach((v, k) => v.fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(o.matrixWorld))
      const [a, b, c] = p, facing = ((b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)) * turned
      if (Math.abs(facing) < 1e-9 || (facing < 0 && mat.side === T.FrontSide)) continue
      const id = wet.push(water) - 1
      points.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
      const x1 = Math.floor(Math.max(a.x, b.x, c.x) / SIDE), z1 = Math.floor(Math.max(a.z, b.z, c.z) / SIDE)
      for (let u = Math.floor(Math.min(a.x, b.x, c.x) / SIDE); u <= x1; u++) for (let v = Math.floor(Math.min(a.z, b.z, c.z) / SIDE); v <= z1; v++) { const at = key(u, v), had = squares.get(at); if (had) had.push(id); else squares.set(at, [id]) }
    }
  })
  return (x: number, z: number): [y: number, wet: boolean] => {
    const name = `${x.toFixed(3)} ${z.toFixed(3)}`, known = seen.get(name)
    if (known) return known
    let y = -Infinity, water = false
    for (const id of squares.get(key(Math.floor(x / SIDE), Math.floor(z / SIDE))) ?? []) {
      const i = id * 9, ax = points[i], az = points[i + 2], bx = points[i + 3], bz = points[i + 5], cx = points[i + 6], cz = points[i + 8], all = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / all, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / all, w = 1 - u - v
      if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue
      const h = u * points[i + 1] + v * points[i + 4] + w * points[i + 7]
      if (h > y) { y = h; water = wet[id] }
    }
    seen.set(name, [y, water])
    return [y, water]
  }
}

/** Finds the ground from above and the rock with a ray, so that nobody has to know how they were made. */
export function corner(world: World3D, view: SceneDef['view'] = {}, solid: T.Object3D): Corner {
  const front = view.yaw ?? 0, eye = new T.PerspectiveCamera(32, 1.4, 1, 400), far = view.distance ?? 36, target = new T.Vector3(...(view.target ?? [0, 0, 0]))
  eye.position.setFromSphericalCoords(far, (90 - (view.pitch ?? 36)) * T.MathUtils.DEG2RAD, front * T.MathUtils.DEG2RAD).add(target)
  eye.lookAt(target); eye.updateMatrixWorld()
  const { kit, root } = world, ray = new T.Raycaster(), up = new T.Vector3(0, 1, 0), reach = kit.land.reach
  root.updateMatrixWorld(true)
  const rock = kit.land.rock, grid = plan(solid), down = (x: number, z: number) => grid(x, z)
  return {
    ...world, front, reach, big: Math.min(3.2, Math.max(1.4, far / 18)),
    seen(x, y, z) {
      const p = new T.Vector3(x, y, z).project(eye); 
      if (Math.abs(p.x) > 0.8 || p.y < -0.72 || p.y > 0.9) return false
      // Along the line to the eye, nothing may stand taller than the line.
      const away = eye.position.clone().sub(new T.Vector3(x, y, z)).normalize()
      for (let s = 0.35; s < far && y + away.y * s < 12 + reach / 2; s += 0.2) if (down(x + away.x * s, z + away.z * s)[0] > y + away.y * s) return false
      return true
    },
    top: (x, z) => { const y = down(x, z)[0]; return y > -Infinity ? y : 0 },
    wet: (x, z) => down(x, z)[1],
    flank(turn, deep, out = 0) {
      const a = (front + turn) * T.MathUtils.DEG2RAD, away = new T.Vector3(Math.sin(a), 0, Math.cos(a)), g = kit.group(root), low = -0.3 - deep * 4.4 * Math.max(1, reach / 14)
      ray.set(away.clone().multiplyScalar(reach * 2).setY(low), away.clone().negate())
      const at = rock ? ray.intersectObject(rock, true)[0]?.point : undefined
      g.position.copy(at ?? away.clone().multiplyScalar(reach * (1 - deep)).setY(low)).addScaledVector(away, out)
      g.quaternion.setFromAxisAngle(up, a)
      return g
    },
  }
}

// ---------- in the rock

const DARK = '#2c241f'
/** A gallery in the rock from `from` to `to` (degrees around the island), as if the side had been cut open: a dark wall behind, a floor, a roof and props. Gives back the way through it, from 0 to 1. */
export function gallery(c: Corner, { from, to, deep = 0.25, fall = 0, high = 0.72, props = '#a07a50' as Paint | null, floor = '#6d6058' as Paint, back = DARK as Paint, bend = 0, wide = 0.45 }: { from: number; to: number; deep?: number; fall?: number; high?: number; props?: Paint | null; floor?: Paint; back?: Paint; bend?: number; wide?: number }) {
  const { kit, root } = c, n = Math.max(8, Math.round(Math.abs(to - from) / 3)), scale = 4.4 * Math.max(1, c.reach / 14), out: T.Vector3[] = [], y: number[] = [], low: number[] = [], top: number[] = []
  const far = (turn: number, d: number) => { const g = c.flank(turn, d); g.removeFromParent(); return Math.hypot(g.position.x, g.position.z) }
  for (let i = 0; i <= n; i++) {
    const k = i / n, turn = from + (to - from) * k, a = (c.front + turn) * T.MathUtils.DEG2RAD, d = deep + fall * k + bend * Math.sin(k * Math.PI)
    out.push(new T.Vector3(Math.sin(a), 0, Math.cos(a))); y.push(-0.3 - d * scale); low.push(far(turn, d + 0.02)); top.push(far(turn, d - (high + 0.12) / scale))
  }
  // The rock is rough and leans outwards. The tunnel is even: it keeps just outside the furthest rock near by.
  const calm = (v: number[]) => { const most = v.map((_, i) => Math.max(...v.slice(Math.max(0, i - 2), i + 3))); return most.map((_, i) => { const near = most.slice(Math.max(0, i - 2), i + 3); return near.reduce((a, b) => a + b, 0) / near.length + 0.06 }) }
  const wall = calm(top), at = (r: number[], up: number, more = 0) => r.map((v, i) => out[i].clone().multiplyScalar(v + more).setY(y[i] + up))
  const band = (a: T.Vector3[], b: T.Vector3[], paint: Paint, flat = 0) => {
    const pos = a.flatMap((p, i) => [...p.toArray(), ...b[i].toArray()]), ix = a.slice(1).flatMap((_, i) => { const k = i * 2; return [k, k + 2, k + 1, k + 1, k + 2, k + 3, k, k + 1, k + 2, k + 1, k + 3, k + 2] })
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix)
    g.setAttribute('normal', new T.Float32BufferAttribute(a.flatMap((_, i) => { const v = flat ? [0, flat, 0] : out[i].toArray(); return [...v, ...v] }), 3))
    kit.mesh(root, g, paint)
  }
  const rock = '#8d857e'
  band(at(wall, 0), at(wall, high), back)
  band(at(wall, 0), at(wall, 0, wide), floor, 1); band(at(wall, -0.1, wide), at(wall, 0, wide), rock); band(at(low, -0.1, -0.4), at(wall, -0.1, wide), rock, -1)
  band(at(wall, high, wide * 0.7), at(wall, high), rock, -1); band(at(wall, high, wide * 0.7), at(wall, high + 0.14, wide * 0.55), rock); band(at(wall, high + 0.14, wide * 0.55), at(wall, high + 0.2, -0.6), rock, 1)
  for (const i of [0, n]) { const p = at(wall, -0.1, wide * 0.4)[i], end = kit.box(root, rock, wide, high + 0.24, 0.14, p.x, p.y, p.z); end.rotation.y = Math.atan2(-out[i].z, out[i].x) }
  if (props) for (let i = 1; i < n; i += 2) {
    const foot = at(wall, 0, wide * 0.6)[i], head = at(wall, high, wide * 0.6)[i]
    kit.rod(root, props, foot.toArray(), head.toArray(), 0.035)
    kit.rod(root, props, head.toArray(), at(wall, high)[i].toArray(), 0.035)
  }
  const way = new T.CatmullRomCurve3(at(wall, 0, wide * 0.38))
  return {
    long: way.getLength(),
    /** Puts something on the floor at `k`, facing along the way (+x forwards), or outwards to the audience (+z). */
    put(o: T.Object3D, k: number, { up = 0, out: more = 0, ahead = true } = {}) {
      const u = Math.min(1, Math.max(0, k)), p = way.getPointAt(u), t = way.getTangentAt(u), a = Math.atan2(p.x, p.z)
      o.position.set(p.x + Math.sin(a) * more, p.y + up, p.z + Math.cos(a) * more)
      o.rotation.set(0, ahead ? Math.atan2(-t.z, t.x) : a, 0)
      return o
    },
  }
}
/** Things that lie in the rock, scattered: gold, silver, fossils, amber. `make` draws one of them, facing outwards. */
export function strewn(c: Corner, n: number, make: (g: T.Group, i: number) => void, { from = -75, to = 75, top = 0.08, low = 0.55, seed = 1 } = {}) {
  for (let i = 0; i < n; i++) make(c.flank(from + (to - from) * ((i + 0.5 + 0.7 * (dice(i, seed) - 0.5)) / n), top + (low - top) * dice(i, seed + 4), 0.1), i)
}
/** A small lamp that is always on: a bead with a soft pool of light around it. */
export function lantern(c: Corner, p: T.Object3D, x = 0, y = 0, z = 0, { color = '#ffb85c', size = 0.9, strength = 0.7 } = {}) {
  c.kit.ball(p, c.kit.lit('#fff1cf'), 0.035, x, y, z)
  return c.kit.halo(p, color, size, x, y, z, { strength, always: true })
}

// ---------- in the air

/** Goes around the island, far out and below, forever. `make` builds it facing +x. A round takes `seconds`; `at` is where on the round it starts. */
export function orbit(c: Corner, make: (g: T.Group) => void | ((t: number) => void), { seconds = 90, far = 1.12, y = -3, at = -0.12, bob = 0.25, back = false } = {}) {
  const g = c.kit.live(c.root), move = make(g), r = c.reach * far, way = back ? -1 : 1
  g.scale.multiplyScalar(Math.max(1, c.big * 0.6))
  c.every((t) => {
    const a = (c.front * Math.PI) / 180 + (at + way * (t / seconds)) * TAU
    g.position.set(Math.sin(a) * r, y + bob * Math.sin(t * 0.7 + at * 9), Math.cos(a) * r)
    g.rotation.y = a + (back ? Math.PI : 0) // the front of the island goes by from left to right
    move?.(t)
  })
  return g
}
/** Sinks from the clouds past the rim, and begins again. `sway` is how far it swings. */
export function sink(c: Corner, n: number, make: (g: T.Group, i: number) => void | ((t: number) => void), { seconds = 40, far = 1.12, from = 5, to = -11, sway = 0.4, spin = 0.2, seed = 1, wide = 150 } = {}) {
  for (let i = 0; i < n; i++) {
    const g = c.kit.live(c.root), move = make(g, i), a = ((c.front + (((i + 0.5) / n) * 2 - 1) * wide) * Math.PI) / 180, r = c.reach * (far + 0.16 * dice(i, seed))
    const size = Math.max(1, c.big * 0.6)
    c.every((t) => {
      const k = (t / seconds + dice(i, seed + 2)) % 1
      g.visible = k < 0.99
      g.position.set(Math.sin(a) * r + Math.sin(t * 0.9 + i) * sway, from + (to - from) * k, Math.cos(a) * r + Math.cos(t * 0.7 + i * 2) * sway)
      g.scale.setScalar(size * Math.max(0.001, Math.min(1, k * 12, (0.99 - k) * 12)))
      g.rotation.y = t * spin * 5 + i
      move?.(t)
    })
  }
}
/** Petals or leaves, that turn over as they fall. */
export function flutter(c: Corner, n: number, colours: string[], { r = 0.2, long = 0.7, ...way }: Parameters<typeof sink>[3] & { r?: number; long?: number } = {}) {
  sink(c, n, (g, i) => { const o = c.kit.live(g); c.kit.ball(o, colours[i % colours.length], r, 0, 0, 0, r * 0.14, r * long); return (t) => o.rotation.set(1.1 * Math.sin(t * 1.3 + i), 0, 0.9 * Math.cos(t * 1.1 + i * 2)) }, { seconds: 36, sway: 0.8, spin: 0.08, ...way })
}
/** Mist that lies around the rim and hardly moves. */
export function mist(c: Corner, { n = 22, color = '#f4f8fa', night = '#5a6a94', y = -0.5, size = 12, strength = 0.6, far = 1.02 } = {}) {
  const day = new T.Color(color), dark = new T.Color(night)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, s = c.kit.live(c.root), m = c.kit.halo(s, color, size * (0.8 + 0.5 * dice(i, 3)), 0, 0, 0, { strength, always: true })
    m.material.blending = T.NormalBlending
    m.scale.y *= 0.24
    c.every((t) => { const b = a + t * 0.01; s.position.set(Math.cos(b) * c.reach * far, y - 0.5 * dice(i, 5) + 0.2 * Math.sin(t * 0.3 + i), Math.sin(b) * c.reach * far); m.material.color.lerpColors(day, dark, c.night()); m.material.opacity = strength * (1 - 0.45 * c.night()) })
  }
}

// ---------- in the evening

/** Lights that come on one after another as it gets dark, and stay. The scene's own windows all come on at once. */
export function lamplighter(c: Corner, spots: P3[], { color = '#ffb85c', size = 1, strength = 0.8, from = 0.15, to = 0.95 } = {}) {
  spots.forEach((p, i) => {
    const s = c.kit.live(c.root, ...p), h = c.kit.halo(s, color, size, 0, 0, 0, { strength, always: true }), on = from + (to - from) * (i / Math.max(1, spots.length - 1))
    c.kit.ball(s, c.kit.lit('#fff0cc'), 0.04 * Math.min(1.5, size))
    c.every(() => { const k = Math.min(1, Math.max(0, (c.night() - on) * 9)); s.visible = k > 0; h.material.opacity = strength * k; s.scale.setScalar(0.4 + 0.6 * k) })
  })
}

// ---------- when nobody touches anything

/** Somebody comes flying from the left (as the audience sees it), lands on `spot`, stays a while and flies on. Gives a position and a heading for second `t`; `k` is 1 while it stands. */
export function visitor(c: Corner, g: T.Object3D, spot: P3, { arrive = 5, leave = 13, away = 18, high = 5, side = -1, seconds = 18 } = {}) {
  const a = (c.front * Math.PI) / 180, right = new T.Vector3(Math.cos(a), 0, -Math.sin(a)), to = new T.Vector3(...spot), from = to.clone().addScaledVector(right, side * away).setY(spot[1] + high), off = to.clone().addScaledVector(right, -side * away).setY(spot[1] + high)
  const heading = Math.atan2(-right.z * -side, right.x * -side), v = new T.Vector3()
  return (t: number) => {
    g.visible = t > 0 && t < seconds
    const inward = Math.min(1, t / arrive), outward = Math.min(1, Math.max(0, (t - leave) / (seconds - leave)))
    if (outward > 0) v.lerpVectors(to, off, outward ** 1.6).setY(spot[1] + high * outward)
    else { const k = 1 - (1 - inward) ** 1.8; v.lerpVectors(from, to, k).setY(spot[1] + high * (1 - k) ** 1.5) }
    g.position.copy(v)
    g.rotation.y = heading
    return hold(t, arrive - 0.3, arrive, leave, leave + 0.3)
  }
}
/** A walk along points, at an even pace, facing ahead (+z, as people do). `k` from 0 to 1. */
export function stroll(points: P3[]) {
  const way = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), false, 'centripetal'), v = new T.Vector3(), t = new T.Vector3()
  return { long: way.getLength(), put(o: T.Object3D, k: number, turn = 0) { const u = Math.min(1, Math.max(0, k)); way.getPointAt(u, v); way.getTangentAt(u, t); o.position.copy(v); o.rotation.y = Math.atan2(t.x, t.z) + turn } }
}
export type { Kit }
