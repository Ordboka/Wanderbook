// A journey by ship or by train on the map of a country. It waits at every stop until the visitor goes on, and its clock follows the timetable.
import * as T from 'three'
import { arrives, leaves, type Voyage } from '@/core/voyage'
import { bake } from './bake'
import { TAU, dice, lerp, part, ramp, smooth } from './ease'
import { SUNRISE, type Light } from './party'
import type { Landmark, World } from './world'

/** Seconds it takes to turn round and cast off, how fast she sails, and the shortest and longest leg. */
const CAST_OFF = 1.6, KNOTS = 0.62, SHORT = 5, LONG = 14
/** How far ahead and behind the camera looks to know which way the coast runs. */
const COAST = 2.4
/** Half as wide as the water she needs, and where the shore is back at its own height. */
const DRAUGHT = 0.17, SHORE = 0.32
/** She turns round in port, so there is this much more room there. */
const BASIN = 0.13
/** How wide and how high a landmark is here, and how far it stays away from the ship. */
const SMALL = 0.56, BERTH = 0.44

/** The rails lie this high above the ground that was cut for them, and the cutting is this wide before it has its own slopes. */
const BED = 0.035, CUTTING = 0.13, SLOPE = 0.4

type Locate = (lat: number, lon: number) => T.Vector3
/** One leg from every stop to the next one. */
export type Route = T.CatmullRomCurve3[]
/** The way of a ship, over the water. */
export const legs = ({ stops }: Voyage, locate: Locate): Route => stops.slice(1).map((s, i) => new T.CatmullRomCurve3([stops[i].at, ...(s.via ?? []), s.at].map(([lat, lon]) => locate(lat, lon).setY(0)), false, 'centripetal'))
/** The way of a train: one long line without a bend at the stations, which climbs with the land but evens out its bumps. */
export function rails({ stops }: Voyage, locate: Locate, height: (x: number, z: number) => number, low = 0.05): Route {
  const all = stops.flatMap((s) => [...(s.via ?? []), s.at]), line = new T.CatmullRomCurve3(all.map(([lat, lon]) => locate(lat, lon).setY(0)), false, 'centripetal')
  const n = Math.ceil(line.getLength() / 0.05), last = all.length - 1, ends = [0]
  for (const s of stops.slice(1)) ends.push(ends.at(-1)! + (s.via?.length ?? 0) + 1)
  // The same number of steps between every two points, or the stations would not lie on one.
  const steps = Math.max(2, Math.ceil(n / last)), at = Array.from({ length: last * steps + 1 }, (_, i) => line.getPoint(i / (last * steps)))
  const far = [0]; for (let i = 1; i < at.length; i++) far.push(far[i - 1] + at[i].distanceTo(at[i - 1]))
  const even = (v: number[], r: number, how: (near: number[]) => number) => v.map((_, i) => { const near: number[] = []; for (let k = i; k >= 0 && far[i] - far[k] <= r; k--) near.push(v[k]); for (let k = i + 1; k < v.length && far[k] - far[i] <= r; k++) near.push(v[k]); return how(near) }), mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length
  const y = even(even(at.map((v) => Math.max(low, height(v.x, v.z))), 0.35, mean), 0.35, mean)
  at.forEach((v, i) => v.setY(y[i] + BED))
  return ends.slice(1).map((end, i) => new T.CatmullRomCurve3(at.slice(ends[i] * steps, end * steps + 1)))
}

/** How far a spot is from the route, up to `reach`, and how high the route is there. */
function nearest(route: Route, reach: number) {
  const near = new Map<string, T.Vector3[]>(), cell = (v: number) => Math.floor(v / reach)
  for (const leg of route) for (const v of leg.getSpacedPoints(Math.ceil(leg.getLength() / 0.04))) { const key = `${cell(v.x)},${cell(v.z)}`; if (!near.has(key)) near.set(key, []); near.get(key)!.push(v) }
  return (x: number, z: number) => {
    let d = reach, y = 0
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const v of near.get(`${cell(x) + i},${cell(z) + j}`) ?? []) { const e = Math.hypot(v.x - x, v.z - z); if (e < d) { d = e; y = v.y } }
    return { d, y }
  }
}
/** How far a spot is from the route, up to `SHORE`. A port counts as nearer than it is. */
export function distance(route: Route) {
  const near = nearest(route, SHORE), ports = [route[0].getPointAt(0), ...route.map((l) => l.getPointAt(1))]
  return (x: number, z: number) => Math.min(near(x, z).d, ...ports.map((p) => Math.max(0, Math.hypot(p.x - x, p.z - z) - BASIN)))
}
type Shape = (y: number, x: number, z: number) => number
/** Opens the sounds that are too narrow for the map: for `shape` in readTerrain. */
export function channel(route: Route): Shape {
  const far = distance(route)
  return (y, x, z) => { const d = far(x, z); return d >= SHORE ? y : lerp(-0.06, y, ramp(d, DRAUGHT, SHORE)) }
}
/** Levels the land under the rails, also for `shape`. */
export function cutting(route: Route): Shape {
  const near = nearest(route, SLOPE)
  return (y, x, z) => { const { d, y: rail } = near(x, z); return d >= SLOPE ? y : lerp(rail - BED, y, ramp(d, CUTTING, SLOPE)) }
}

export class Journey {
  readonly root = new T.Group()
  /** The stop she lies at, or the one she left last. */
  stop = 0
  /** Is she on her way? */
  sailing = false
  /** Hours since midnight before the first day. */
  time = 0
  light: Light = {}
  /** What the camera follows: the ship, or the middle of the train. */
  readonly ship: T.Group
  /** The way the camera looks, in degrees. */
  yaw = 0
  /** Where the names of the ports hang. */
  readonly signs: { port: string; at: T.Vector3 }[] = []
  /** She has come alongside. */
  onArrive?: () => void
  readonly train: boolean
  private legs: Route
  private long: number[]
  private t = 0
  private heading = 0
  private turned = 0
  private wake: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  private hull: T.Group
  readonly cars: T.Group[] = []
  /** Everything on the map that is this very ship or train. It makes room while we travel. */
  private double: T.Object3D[] = []

  constructor(private world: World, readonly voyage: Voyage, vessel: Awaited<ReturnType<Voyage['vessel']>>, landmarks: (Landmark | undefined)[]) {
    const { kit } = world, where: Locate = (a, b) => world.where(a, b)
    const route = world.routes.get(voyage.id)
    if (!route) throw new Error(`The scene does not say which way "${voyage.id}" goes: call routes()`)
    this.train = voyage.kind === 'train'
    this.legs = voyage.homeward ? route.map((l) => new T.CatmullRomCurve3(l.points.toReversed(), false, l.curveType)).reverse() : route
    this.long = this.legs.map((l) => l.getLength())
    this.root.userData.live = true
    world.root.traverse((o) => { if (o.userData.voyage?.split(' ').includes(voyage.id)) this.double.push(o) })
    // The chart: a line of dots, and in every port the thing it is known for. A train has its rails.
    if (!this.train) for (const [i, leg] of this.legs.entries()) for (let k = 0.5; k < this.long[i] / 0.2; k++) { const v = leg.getPointAt((k * 0.2) / this.long[i]); kit.disk(this.root, '#fff6dc', 0.02, 0.012, v.x, 0.004, v.z, 0.02, 8) }
    const away = distance(this.legs)
    voyage.stops.forEach((s, i) => {
      const quay = where(...s.at), at = this.town(quay, this.seaward(i), away, this.signs.map((o) => o.at)), base = kit.group(this.root, at.x, at.y, at.z)
      kit.disk(base, '#a39c8c', 0.4, 0.3, 0, -0.29, 0, 0.29, 9)
      const mark = kit.group(base, 0, 0.02, 0)
      landmarks[i]?.(kit, mark)
      const size = new T.Box3().setFromObject(mark).getSize(new T.Vector3())
      mark.scale.setScalar(Math.min(0.5, SMALL / Math.max(size.x, size.y, size.z)))
      // Only its shape is borrowed. What moves on the other map stands still here.
      mark.traverse((o) => { o.userData.live = false })
      this.signs.push({ port: s.port, at: new T.Vector3(at.x, at.y + new T.Box3().setFromObject(mark).getSize(new T.Vector3()).y + 0.16, at.z) })
    })
    bake(this.root)
    this.ship = kit.live(this.root)
    this.hull = kit.live(this.ship)
    if (this.train) for (let i = 0; i < (voyage.cars ?? 1); i++) { const g = kit.live(this.root); vessel(kit, g, i); bake(g); this.cars.push(g) }
    else vessel(kit, this.hull, 0)
    bake(this.hull)
    // The wake is painted on the water behind her, where she has just been.
    const n = 36, g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 6), 3))
    g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: n * 2 }, (_, i) => [1, 1, 1, 0.75 * (1 - Math.floor(i / 2) / (n - 1)) ** 1.5]).flat(), 4))
    g.setIndex(Array.from({ length: n - 1 }, (_, i) => [i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3]).flat())
    this.wake = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }))
    this.wake.frustumCulled = false
    this.wake.userData.ghost = true
    this.root.add(this.wake)
    this.lie(0)
  }

  /** Room for a landmark as near the quay as can be: on land, and clear of the ship. Behind her, too, as seen from the sea. Between mountains it stands on top of what is around it, and not in front of the next one. */
  private town(quay: T.Vector3, sea: T.Vector3, away: (x: number, z: number) => number, others: T.Vector3[]) {
    let best = quay, most = Infinity
    for (let r = BERTH; r < 1.1; r += 0.08) for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU, x = quay.x + Math.cos(a) * r, z = quay.z + Math.sin(a) * r
      if (away(x, z) < SHORE) continue
      const around = [0, 1, 2, 3, 4, 5].map((k) => this.world.ground(x + Math.cos((k * TAU) / 6) * 0.2, z + Math.sin((k * TAU) / 6) * 0.2)), mean = around.reduce((a, b) => a + Math.max(0, b), 0) / 6 + 0.04, y = this.train ? lerp(mean, Math.max(...around), 0.7) : mean, wet = around.filter((h) => h <= 0).length
      const hidden = this.train ? Math.max(0, ...[0.3, 0.45, 0.6, 0.8, 1].map((d) => this.world.ground(x + sea.x * d, z + sea.z * d) - y - d * 0.5)) : 0 // a mountain between us and it
      const cost = hidden * 5 + r + wet * 0.12 + Math.max(0, mean - (this.train ? quay.y : 0.12)) * 2.5 + (this.train ? 1.6 : 0.5) * Math.max(0, Math.cos(a) * sea.x + Math.sin(a) * sea.z + 0.3) + others.reduce((n, o) => n + Math.max(0, 0.75 - Math.hypot(o.x - x, o.z - z)), 0) * (this.train ? 3 : 0)
      if (cost < most) { most = cost; best = new T.Vector3(x, Math.max(0.05, y), z) }
    }
    return best
  }

  get here() { return this.voyage.stops[this.stop] }
  get next() { return this.voyage.stops[this.stop + 1] }
  /** Seconds from this port to the next. */
  private get seconds() { return CAST_OFF + Math.min(LONG, Math.max(SHORT, this.long[this.stop] / KNOTS)) }
  /** From 0 to 1, how far she is on this leg. */
  get way() { return this.sailing ? smooth(part(this.t, CAST_OFF, this.seconds)) : 0 }

  /** Lies at the quay in port `i`. */
  lie(i: number) {
    this.stop = i
    this.sailing = false
    this.t = 0
    this.turned = this.heading = i ? turn(this.legs[i - 1].getTangentAt(1)) : turn(this.legs[0].getTangentAt(0))
    this.pose(0)
    this.yaw = this.coast()
  }
  sail() {
    if (this.sailing || !this.next) return
    this.sailing = true
    this.t = 0
  }
  /** On to the next port at once. */
  skip() { if (this.sailing) { this.lie(this.stop + 1); this.onArrive?.() } }

  /** The one on the map is hidden while we have it, or back in its place. */
  hide(away: boolean) { for (const o of this.double) o.visible = !away }
  update(dt: number) {
    if (this.sailing) {
      this.t += dt
      if (this.t >= this.seconds) { this.lie(this.stop + 1); this.onArrive?.() }
    }
    this.pose(dt)
    // The way the camera looks turns slowly, however the fjord winds.
    this.yaw += wrap(this.coast() - this.yaw) * (1 - Math.exp(-dt * 0.9))
  }

  private pose(dt: number) {
    const { ship, hull, stop, way } = this, leg = this.legs[Math.min(stop, this.legs.length - 1)], end = stop === this.legs.length
    const { here, next } = this
    this.time = this.sailing && next ? lerp(leaves(here), arrives(next), way) : arrives(here)
    this.sky()
    if (this.train) return this.roll()
    ship.position.copy(end ? leg.getPointAt(1) : leg.getPointAt(way))
    if (this.sailing) this.heading = this.turned + wrapped(turn(leg.getTangentAt(way)) - this.turned) * ramp(this.t, 0.2, CAST_OFF + 0.4)
    ship.rotation.y = this.heading
    hull.position.y = 0.006 * Math.sin(this.world.time * 1.7)
    hull.rotation.x = 0.02 * Math.sin(this.world.time * 1.1)
    this.foam(way, end ? 0 : this.sailing ? ramp(this.t, CAST_OFF, CAST_OFF + 1.4) * (1 - ramp(this.t, this.seconds - 1, this.seconds)) : 0)
    if (dt && this.sailing && this.t > CAST_OFF + 0.4 && dice(this.t, 3) < 0.3) this.world.sparks.burst(hull.localToWorld(new T.Vector3(-0.09, 0.27, 0)), { n: 1, colors: ['#ffffff', '#dfe5ea'], speed: 0.03, up: 0.25, gravity: -0.12, life: 1.5, size: 0.028 })
  }
  /** All carriages on the rails, with the station in the middle of the train as far as there are rails for it. */
  private roll() {
    const { stop, way, long } = this, gap = this.voyage.gap ?? 0.3, half = (this.cars.length * gap) / 2, all = long.reduce((a, b) => a + b, 0), at = (i: number) => Math.min(all - half, Math.max(half, long.slice(0, i).reduce((a, b) => a + b, 0)))
    const mid = lerp(at(stop), at(Math.min(long.length, stop + 1)), way)
    this.ship.position.copy(this.along(mid))
    this.cars.forEach((g, i) => {
      const s = mid + half - (i + 0.5) * gap, a = this.along(s + gap * 0.4), b = this.along(s - gap * 0.4), d = a.clone().sub(b)
      g.position.lerpVectors(a, b, 0.5)
      g.rotation.set(0, turn(d), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'YXZ')
      if (!i) this.ship.rotation.y = turn(d)
    })
    this.wake.visible = false
  }
  private sky() {
    // Spring or autumn: the day is as long as the night, all along the coast.
    const h = this.time % 24, dark = 1 - ramp(h, 5.5, 7.5) * (1 - ramp(h, 18, 20)), dusk = Math.max(0, 1 - Math.abs(h - 6.6) / 1.6, 1 - Math.abs(h - 18.8) / 1.6)
    this.light = { night: dark, ...SUNRISE, much: 0.8 * smooth(dusk) }
  }
  private foam(way: number, much: number) {
    const { geometry: g, material: m } = this.wake, p = g.attributes.position, n = p.count / 2, leg = this.legs[Math.min(this.stop, this.legs.length - 1)], long = leg.getLength()
    this.wake.visible = much > 0.01
    if (!this.wake.visible) return
    m.opacity = much
    for (let i = 0; i < n; i++) {
      const k = Math.max(0, way - (0.16 + i * 0.036) / long), v = leg.getPointAt(k), d = leg.getTangentAt(k), w = 0.03 + 0.09 * (i / n) ** 0.7
      p.setXYZ(i * 2, v.x - d.z * w, 0.012, v.z + d.x * w)
      p.setXYZ(i * 2 + 1, v.x + d.z * w, 0.012, v.z - d.x * w)
    }
    p.needsUpdate = true
  }
  /** Stands on the side of the open sea and a little behind, so that the coast is the backdrop. She goes north with the land on her right, and home with it on her left. A train is seen from the same side both ways. */
  private coast() { const { x, z } = this.seaward(this.stop, this.way); return Math.atan2(x, z) * T.MathUtils.RAD2DEG }
  private seaward(stop: number, way = 0) {
    const at = this.long.slice(0, stop).reduce((a, b) => a + b, 0) + way * (this.long[stop] ?? 0), a = this.along(at - COAST), d = this.along(at + COAST).sub(a).normalize()
    const side = this.voyage.homeward ? -0.86 : 0.86
    return new T.Vector3(-0.5 * d.x + side * d.z, 0, -0.5 * d.z - side * d.x)
  }
  private along(at: number) {
    let i = 0
    while (i < this.long.length - 1 && at > this.long[i]) at -= this.long[i++]
    return this.legs[i].getPointAt(Math.min(1, Math.max(0, at / this.long[i])))
  }
  dispose() {
    this.root.removeFromParent()
    this.root.traverse((o) => { if (o instanceof T.Mesh) o.geometry.dispose() })
  }
}
const turn = (d: T.Vector3) => Math.atan2(-d.z, d.x)
/** The short way round, in degrees and in radians. */
const wrap = (a: number) => a - Math.round(a / 360) * 360, wrapped = (a: number) => a - Math.round(a / TAU) * TAU
