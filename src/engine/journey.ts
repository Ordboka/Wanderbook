// A journey by ship on the map of a country. It lies in port until the visitor sails on, and its clock follows the timetable.
import * as T from 'three'
import { hours, type Voyage } from '@/core/voyage'
import { bake } from './bake'
import { TAU, dice, lerp, part, ramp, smooth } from './ease'
import type { P2 } from './kit'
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

type Locate = (lat: number, lon: number) => T.Vector3
/** The way from every stop to the next one. */
export const legs = ({ stops }: Voyage, locate: Locate) => stops.slice(1).map((s, i) => new T.CatmullRomCurve3([stops[i].at, ...(s.via ?? []), s.at].map(([lat, lon]) => locate(lat, lon).setY(0)), false, 'centripetal'))

/** How far a spot is from the route, up to `SHORE`. A port counts as nearer than it is. */
export function distance(route: T.CatmullRomCurve3[]) {
  const near = new Map<string, P2[]>(), cell = (v: number) => Math.floor(v / SHORE)
  for (const leg of route) for (const { x, z } of leg.getSpacedPoints(Math.ceil(leg.getLength() / 0.04))) { const key = `${cell(x)},${cell(z)}`; if (!near.has(key)) near.set(key, []); near.get(key)!.push([x, z]) }
  const ports = [route[0].getPointAt(0), ...route.map((l) => l.getPointAt(1))]
  return (x: number, z: number) => {
    let best = Math.min(SHORE, ...ports.map((p) => Math.max(0, Math.hypot(p.x - x, p.z - z) - BASIN)))
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [u, v] of near.get(`${cell(x) + i},${cell(z) + j}`) ?? []) best = Math.min(best, Math.hypot(u - x, v - z))
    return best
  }
}
/** Opens the sounds that are too narrow for the map: for `shape` in readTerrain. */
export function channel(route: T.CatmullRomCurve3[]) {
  const far = distance(route)
  return (y: number, x: number, z: number) => { const d = far(x, z); return d >= SHORE ? y : lerp(-0.06, y, ramp(d, DRAUGHT, SHORE)) }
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
  readonly ship: T.Group
  /** The way the camera looks, in degrees. */
  yaw = 0
  /** Where the names of the ports hang. */
  readonly signs: { port: string; at: T.Vector3 }[] = []
  /** She has come alongside. */
  onArrive?: () => void
  private legs: T.CatmullRomCurve3[]
  private long: number[]
  private t = 0
  private heading = 0
  private turned = 0
  private wake: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  private hull: T.Group

  constructor(private world: World, readonly voyage: Voyage, vessel: Awaited<ReturnType<Voyage['vessel']>>, landmarks: (Landmark | undefined)[]) {
    const { kit } = world, where: Locate = (a, b) => world.where(a, b)
    this.legs = legs(voyage, where)
    this.long = this.legs.map((l) => l.getLength())
    this.root.userData.live = true
    // The chart: a line of dots, and in every port the thing it is known for.
    for (const [i, leg] of this.legs.entries()) for (let k = 0.5; k < this.long[i] / 0.2; k++) { const v = leg.getPointAt((k * 0.2) / this.long[i]); kit.disk(this.root, '#fff6dc', 0.02, 0.012, v.x, 0.004, v.z, 0.02, 8) }
    const away = distance(this.legs)
    voyage.stops.forEach((s, i) => {
      const quay = where(...s.at), at = this.town(quay, this.seaward(i), away), base = kit.group(this.root, at.x, at.y, at.z)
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
    vessel(kit, this.hull)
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

  /** Room for a landmark as near the quay as can be: on land, and clear of the ship. Behind her, too, as seen from the sea. */
  private town(quay: T.Vector3, sea: T.Vector3, away: (x: number, z: number) => number) {
    let best = quay, most = Infinity
    for (let r = BERTH; r < 1.1; r += 0.08) for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU, x = quay.x + Math.cos(a) * r, z = quay.z + Math.sin(a) * r
      if (away(x, z) < SHORE) continue
      const around = [0, 1, 2, 3, 4, 5].map((k) => this.world.ground(x + Math.cos((k * TAU) / 6) * 0.2, z + Math.sin((k * TAU) / 6) * 0.2)), y = around.reduce((a, b) => a + Math.max(0, b), 0) / 6 + 0.04, wet = around.filter((h) => h <= 0).length
      const cost = r + wet * 0.12 + Math.max(0, y - 0.12) * 2.5 + 0.5 * Math.max(0, Math.cos(a) * sea.x + Math.sin(a) * sea.z + 0.3)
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
    ship.position.copy(end ? leg.getPointAt(1) : leg.getPointAt(way))
    if (this.sailing) this.heading = this.turned + wrapped(turn(leg.getTangentAt(way)) - this.turned) * ramp(this.t, 0.2, CAST_OFF + 0.4)
    ship.rotation.y = this.heading
    hull.position.y = 0.006 * Math.sin(this.world.time * 1.7)
    hull.rotation.x = 0.02 * Math.sin(this.world.time * 1.1)
    // The timetable.
    const { here, next } = this, from = here.leave ?? here.arrive!, to = next?.arrive
    this.time = this.sailing && to ? lerp(hours(from), hours(to), way) : hours(here.arrive ?? here.leave!)
    // Spring or autumn: the day is as long as the night, all along the coast.
    const h = this.time % 24, dark = 1 - ramp(h, 5.5, 7.5) * (1 - ramp(h, 18, 20)), dusk = Math.max(0, 1 - Math.abs(h - 6.6) / 1.6, 1 - Math.abs(h - 18.8) / 1.6)
    this.light = { night: dark, ...SUNRISE, much: 0.8 * smooth(dusk) }
    this.foam(way, end ? 0 : this.sailing ? ramp(this.t, CAST_OFF, CAST_OFF + 1.4) * (1 - ramp(this.t, this.seconds - 1, this.seconds)) : 0)
    if (dt && this.sailing && this.t > CAST_OFF + 0.4 && dice(this.t, 3) < 0.3) this.world.sparks.burst(hull.localToWorld(new T.Vector3(-0.09, 0.27, 0)), { n: 1, colors: ['#ffffff', '#dfe5ea'], speed: 0.03, up: 0.25, gravity: -0.12, life: 1.5, size: 0.028 })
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
  /** Stands on the side of the open sea and a little behind, so that the coast is the backdrop. She goes north with the land on her right. */
  private coast() { const { x, z } = this.seaward(this.stop, this.way); return Math.atan2(x, z) * T.MathUtils.RAD2DEG }
  private seaward(stop: number, way = 0) {
    const at = this.long.slice(0, stop).reduce((a, b) => a + b, 0) + way * (this.long[stop] ?? 0), a = this.along(at - COAST), d = this.along(at + COAST).sub(a).normalize()
    return new T.Vector3(-0.5 * d.x + 0.86 * d.z, 0, -0.5 * d.z - 0.86 * d.x)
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
