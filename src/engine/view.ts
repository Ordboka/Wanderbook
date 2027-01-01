// Finds a camera angle from which a show can be seen, when a house or a hill is in the way.
import * as T from 'three'
import type { Running, World } from './world'

/** A show, and the second it is at. */
export type Plan = Pick<Running, 'show' | 'target' | 't'>
export interface Angle { yaw: number; pitch: number }
/** A close-up of the scene as it is posed now: the point it is about, how far around that point the picture reaches, and where the camera is from a given angle. */
export interface Shot { about: T.Vector3; reach: number; eye(angle: Angle): T.Vector3 }

/** Lower than this, the picture is mostly the edge of the island. */
const LOW = 15
/** The camera starts to draw this far in front of itself, and things may stick into the ground a little. */
const NEAR = 0.5, SKIN = 0.04
/** Moving the camera has to show at least this much more. */
const ENOUGH = 0.1
const CELL = 0.5, MOMENTS = 7, MANY = 14

/** Everything solid in a scene as it stands now, sorted into squares of ground, so that a line of sight only meets what is under it. */
export class Scenery {
  readonly owner: Uint32Array
  private x0 = 0
  private z0 = 0
  private nx = 0
  private nz = 0
  private tri: Float32Array
  private both: Uint8Array
  private start: Uint32Array
  private list: Uint32Array
  private top: Float32Array

  /** `cell` is how wide the squares are. `sheets` says for each mesh which part of the map it folds away with, if any. */
  constructor(meshes: T.Mesh[], private cell = CELL, private sheets: (T.Object3D | undefined)[] = []) {
    const size = (m: T.Mesh) => Math.floor((m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3), count = meshes.reduce((n, m) => n + size(m), 0)
    const tri = (this.tri = new Float32Array(count * 9)), both = (this.both = new Uint8Array(count))
    this.owner = new Uint32Array(count)
    let k = 0
    meshes.forEach((m, who) => {
      const p = m.geometry.attributes.position, { index } = m.geometry, n = size(m), two = +((m.material as T.Material).side === T.DoubleSide), e = m.matrixWorld.elements, ix = index?.array, xyz = numbers(p)
      // Written out, because a show can have a crowd of a hundred thousand triangles, and this is done for every moment of it.
      for (let i = 0, o = k * 9; i < n * 3; i++, o += 3) {
        const v = (ix ? ix[i] : i) * 3, x = xyz[v], y = xyz[v + 1], z = xyz[v + 2]
        tri[o] = e[0] * x + e[4] * y + e[8] * z + e[12]
        tri[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]
        tri[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]
      }
      both.fill(two, k, k + n)
      this.owner.fill(who, k, k + n)
      k += n
    })
    let x1 = -Infinity, z1 = -Infinity
    this.x0 = this.z0 = Infinity
    for (let i = 0; i < tri.length; i += 3) { const x = tri[i], z = tri[i + 2]; if (x < this.x0) this.x0 = x; if (x > x1) x1 = x; if (z < this.z0) this.z0 = z; if (z > z1) z1 = z }
    if (tri.length) { this.nx = Math.floor((x1 - this.x0) / cell) + 1; this.nz = Math.floor((z1 - this.z0) / cell) + 1 }
    this.start = new Uint32Array(this.nx * this.nz + 1)
    this.top = new Float32Array(this.nx * this.nz).fill(-Infinity)
    // From and to which square each triangle reaches: columns, then rows.
    const { x0, z0, nx } = this, span = new Int32Array(count * 4)
    for (let k = 0, o = 0; k < count; k++, o += 9) {
      span[k * 4] = Math.floor((Math.min(tri[o], tri[o + 3], tri[o + 6]) - x0) / cell); span[k * 4 + 1] = Math.floor((Math.max(tri[o], tri[o + 3], tri[o + 6]) - x0) / cell)
      span[k * 4 + 2] = Math.floor((Math.min(tri[o + 2], tri[o + 5], tri[o + 8]) - z0) / cell); span[k * 4 + 3] = Math.floor((Math.max(tri[o + 2], tri[o + 5], tri[o + 8]) - z0) / cell)
    }
    const each = (f: (cell: number, k: number) => void) => {
      for (let k = 0; k < count; k++) for (let j = span[k * 4 + 2]; j <= span[k * 4 + 3]; j++) for (let i = span[k * 4]; i <= span[k * 4 + 1]; i++) f(j * nx + i, k)
    }
    each((cell, k) => { this.start[cell + 1]++; this.top[cell] = Math.max(this.top[cell], this.tri[k * 9 + 1], this.tri[k * 9 + 4], this.tri[k * 9 + 7]) })
    for (let i = 0; i < this.nx * this.nz; i++) this.start[i + 1] += this.start[i]
    const next = this.start.slice()
    this.list = new Uint32Array(this.start[this.nx * this.nz])
    each((cell, k) => { this.list[next[cell]++] = k })
  }

  /** Is anything between `from` and `far` along this ray? Meshes that `skip` marks do not count. */
  blocks(ray: T.Ray, from: number, far: number, skip?: Uint8Array) { return this.reach(ray, from, far, skip, true) < far }
  /** How far it is along this ray to the first thing, or `far` if there is nothing. With `any` it does not have to be the first. */
  reach({ origin: o, direction: d }: T.Ray, from: number, far: number, skip?: Uint8Array, any = false) {
    // Walk from square to square, as seen from above.
    const { cell: wide } = this
    let i = Math.floor((o.x + d.x * from - this.x0) / wide), j = Math.floor((o.z + d.z * from - this.z0) / wide), t = from
    const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, di = Math.abs(wide / d.x), dj = Math.abs(wide / d.z)
    let ti = d.x ? (this.x0 + (i + +(si > 0)) * wide - o.x) / d.x : Infinity, tj = d.z ? (this.z0 + (j + +(sj > 0)) * wide - o.z) / d.z : Infinity
    let first = far
    while (t < first) {
      const end = Math.min(ti, tj, far)
      if (i >= 0 && j >= 0 && i < this.nx && j < this.nz) {
        const cell = j * this.nx + i
        if (Math.min(o.y + d.y * t, o.y + d.y * end) <= this.top[cell]) for (let n = this.start[cell]; n < this.start[cell + 1]; n++) if (!skip?.[this.owner[this.list[n]]] && !this.sheets[this.owner[this.list[n]]]?.userData.folded) { first = this.meets(this.list[n], o, d, from, first); if (any && first < far) return first }
      }
      t = end
      if (ti < tj) { i += si; ti += di } else { j += sj; tj += dj }
    }
    return first
  }
  /** How far it is to triangle `k`, or `far` if the ray misses it. */
  private meets(k: number, o: T.Vector3, d: T.Vector3, from: number, far: number) {
    const q = this.tri, i = k * 9, ax = q[i], ay = q[i + 1], az = q[i + 2]
    const ux = q[i + 3] - ax, uy = q[i + 4] - ay, uz = q[i + 5] - az, vx = q[i + 6] - ax, vy = q[i + 7] - ay, vz = q[i + 8] - az
    const px = d.y * vz - d.z * vy, py = d.z * vx - d.x * vz, pz = d.x * vy - d.y * vx, det = ux * px + uy * py + uz * pz
    if (this.both[k] ? Math.abs(det) < 1e-9 : det < 1e-9) return far // the back of a wall is not drawn
    const sx = o.x - ax, sy = o.y - ay, sz = o.z - az, a = (sx * px + sy * py + sz * pz) / det
    if (a < 0 || a > 1) return far
    const rx = sy * uz - sz * uy, ry = sz * ux - sx * uz, rz = sx * uy - sy * ux, b = (d.x * rx + d.y * ry + d.z * rz) / det
    if (b < 0 || a + b > 1) return far
    const t = (vx * rx + vy * ry + vz * rz) / det
    return t > from && t < far ? t : far
  }
}

/** The bare numbers of a list of points, three for each. Asking three.js for them one by one takes several times as long. */
const numbers = (p: T.BufferAttribute | T.InterleavedBufferAttribute) => (p instanceof T.BufferAttribute && p.itemSize === 3 && !p.normalized ? p.array : Float32Array.from({ length: p.count * 3 }, (_, i) => p.getComponent(Math.floor(i / 3), i % 3)))

interface Parts { scenery: Scenery; solids: T.Mesh[]; live: T.Mesh[] }
const known = new WeakMap<World, Parts>()
/** All that stands in a scene when nothing is going on, and which of it can move. Sorted once: call it while a place loads, and the first show starts without a hitch. */
export function parts(world: World): Parts {
  let found = known.get(world)
  if (!found) {
    const solids: T.Mesh[] = [], live: T.Mesh[] = [], sheets: (T.Object3D | undefined)[] = []
    const visit = (o: T.Object3D, moves: boolean, there: boolean, sheet?: T.Object3D) => {
      if (o === world.sparks.mesh || o === world.party?.root || o.userData.ghost) return
      // A whole map that folds away stands as still as any other.
      if (folds(o)) sheet = o; else { moves ||= !!o.userData.live; there &&= o.visible }
      if (o instanceof T.Mesh && o.geometry.attributes.position?.count) {
        if (moves || !there) live.push(o)
        if (there && solid(o)) { solids.push(o); sheets.push(sheet) }
      }
      for (const c of o.children) visit(c, moves, there, sheet)
    }
    visit(world.root, false, true)
    known.set(world, (found = { scenery: new Scenery(solids, CELL, sheets), solids, live }))
  }
  return found
}
/** A map that makes room for another one below it says so with `userData.folded`: true while it is away. */
export const folds = (o: T.Object3D) => o.userData.folded !== undefined
const solid = (m: T.Mesh) => !(m.material as T.Material).transparent && !(m instanceof T.InstancedMesh)
const shown = (o: T.Object3D | null): boolean => !o || (o.visible && shown(o.parent))
const within = (o: T.Object3D | null, group: T.Object3D): boolean => !!o && (o === group || within(o.parent, group))
function ball(m: T.Mesh, into = new T.Sphere()) {
  if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere()
  return into.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld)
}

interface Thing { at: T.Vector3; weight: number; actor: boolean; mesh: T.Mesh }
interface Moment { cast: Thing[]; walls: T.Mesh[]; big: Scenery; shot: Shot }

/**
 * The angle nearest to `now` that shows most of what happens. Rehearses the show to find out who takes part:
 * everything that moves, appears or disappears. `seen` is the part of it that is in sight from there, `before` from `now`. `shot` is asked while the show is posed, so it may follow somebody.
 */
export function clearest(world: World, { show, target, t }: Plan, now: Angle, shot: () => Shot): Angle & { seen: number; before: number } {
  world.rehearse(show, 0)
  world.root.updateMatrixWorld(true)
  const { scenery, solids, live } = parts(world), pose = (at: number) => { world.rehearse(show, at); world.root.updateMatrixWorld(true) }
  const times = Array.from({ length: MOMENTS }, (_, i) => ((i + 0.7) / (MOMENTS + 0.4)) * show.seconds)

  const rest = live.map((m) => (shown(m) ? m.matrixWorld.clone() : null)), actors = new Set<T.Mesh>()
  for (const at of times) { pose(at); live.forEach((m, i) => { const was = rest[i]; if (shown(m) ? !was || !same(was, m.matrixWorld) : was) actors.add(m) }) }

  // The angles to choose from. First the one we have. If that will not do, rather look down over the rooftops than walk around.
  const angles = [{ yaw: now.yaw, pitch: Math.max(LOW, now.pitch), cost: -1 }]
  for (const pitch of [25, 35, 45, 55, 65]) for (let turn = -150; turn <= 180; turn += 30) angles.push({ yaw: now.yaw + turn, pitch, cost: 0.4 * (Math.abs(turn) / 180) + 0.6 * (Math.abs(pitch - 42) / 90) })

  angles.sort((a, b) => a.cost - b.cost)

  // Pose the show once more, now that we know who to watch.
  const moments = times.map((at): Moment => {
    pose(at)
    const cast: Thing[] = [], walls: T.Mesh[] = []
    for (const mesh of live) {
      const actor = actors.has(mesh)
      if (!(actor || within(mesh, target)) || !shown(mesh)) continue
      const { center, radius } = ball(mesh)
      if (radius < 0.02) continue // waiting for its cue
      cast.push({ at: center, weight: Math.min(0.2, radius) * (actor ? 1 : 0.4), actor, mesh })
      if (actor && radius > 0.6 && solid(mesh)) walls.push(mesh)
    }
    // From big to small, and then every so many: a painter counts, not only the houses.
    const view = shot(), near = cast.filter((c) => c.at.distanceTo(view.about) < view.reach).sort((a, b) => b.weight - a.weight), step = Math.max(1, near.length / MANY)
    return { cast: near.filter((_, i) => Math.floor(i / step) !== Math.floor((i - 1) / step)), walls, big: new Scenery(walls), shot: view }
  })
  pose(t)

  const ray = new T.Ray(), to = new T.Vector3(), others = Uint8Array.from(solids, (m) => +actors.has(m)), all = Uint8Array.from(solids, (m) => +(actors.has(m) || within(m, target)))
  /** The part of the show that is in sight, or 0 as soon as it cannot be more than `atLeast` any more. */
  const visible = (n: number, atLeast = 0) => {
    let sum = 0, count = 0, missed = 0
    for (const { cast, walls, big, shot } of moments) {
      const eye = shot.eye(angles[n])
      let clear = 0, total = 0
      for (const c of cast) {
        total += c.weight
        const far = to.subVectors(c.at, eye).length() - SKIN
        ray.set(eye, to.normalize())
        if (!scenery.blocks(ray, NEAR, far, c.actor ? others : all) && !(walls.length && big.blocks(ray, NEAR, far, Uint8Array.from(walls, (m) => +(m === c.mesh))))) clear += c.weight
      }
      if (total) { sum += clear / total; missed += 1 - clear / total; count++ }
      if (missed / MOMENTS > 1 - atLeast) return 0
    }
    return count ? sum / count : 1
  }
  const before = visible(0)
  let best = 0, seen = before, most = -Infinity
  // They get dearer and dearer, so stop when even a perfect view would not be worth it.
  if (before <= 1 - ENOUGH) for (let n = 1; n < angles.length && 1 - angles[n].cost > most; n++) {
    const part = visible(n, Math.max(most + angles[n].cost, before + ENOUGH))
    if (part - angles[n].cost > most && part >= before + ENOUGH) { most = part - angles[n].cost; best = n; seen = part }
  }
  const { yaw, pitch } = angles[best]
  return { yaw, pitch, seen, before }
}
const same = (a: T.Matrix4, b: T.Matrix4) => a.elements.every((n, i) => Math.abs(n - b.elements[i]) < 1e-3)
