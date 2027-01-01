// Finds what is under the finger. Three.js tries every triangle, and a whole place is baked into one mesh of a hundred thousand:
// too slow for every move of the mouse, and a tap looks in seventeen spots.
import * as T from 'three'
import { Scenery } from './view'

/** A mesh with fewer triangles than this is quick enough as it is. */
const BIG = 500
interface Sorted { geometry: T.BufferGeometry; version: number; side: T.Side; scenery: Scenery }
const known = new WeakMap<T.Mesh, Sorted>()
const probe = new T.Mesh(), inverse = new T.Matrix4(), local = new T.Ray(), round = new T.Sphere(), hits: T.Intersection[] = []

/** The triangles of a big mesh by square of its own ground, so that it can move. Nothing for a small mesh, or one that three.js has to look at itself. */
function sorted(m: T.Mesh) {
  const { geometry, material } = m, p = geometry.attributes.position as T.BufferAttribute | undefined, count = (geometry.index?.count ?? p?.count ?? 0) / 3
  if (!p || count < BIG || m.userData.keep || m instanceof T.InstancedMesh || m instanceof T.SkinnedMesh || Array.isArray(material) || material.side === T.BackSide || m.raycast !== T.Mesh.prototype.raycast || geometry.drawRange.count !== Infinity || geometry.morphAttributes.position) return
  const was = known.get(m)
  if (was && was.geometry === geometry && was.version === p.version && was.side === material.side) return was.scenery
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!, wide = Math.max(max.x - min.x, max.z - min.z)
  probe.geometry = geometry
  probe.material = material
  const scenery = new Scenery([probe], wide / Math.min(256, Math.ceil(Math.sqrt(count) / 2)) || 1)
  known.set(m, { geometry, version: p.version, side: material.side, scenery })
  return scenery
}
/** The work that the first move of the mouse would have to wait for, in small pieces. */
export function sortBig(root: T.Object3D) { const jobs: (() => void)[] = []; root.traverse((o) => { if (o instanceof T.Mesh && (o.geometry.index?.count ?? o.geometry.attributes.position?.count ?? 0) >= BIG * 3) jobs.push(() => void sorted(o)) }); return jobs }

/** The first thing along the ray that can be seen, and where it is hit. Sprites, ghosts and `skip` do not count. */
export function first(root: T.Object3D, caster: T.Raycaster, skip?: T.Object3D): { object: T.Object3D; point: T.Vector3 } | undefined {
  const { ray, far } = caster
  let object: T.Object3D | undefined, near = far
  const visit = (o: T.Object3D) => {
    if (!o.visible) return
    if (o !== skip && !o.userData.ghost && !(o instanceof T.Sprite) && o.layers.test(caster.layers)) {
      const scenery = o instanceof T.Mesh ? sorted(o) : undefined
      if (scenery) {
        const m = o as T.Mesh
        if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere()
        round.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld)
        const mid = round.center.distanceTo(ray.origin), from = Math.max(caster.near, mid - round.radius * 1.01), to = Math.min(near, mid + round.radius * 1.01)
        if (from < to && ray.intersectsSphere(round) && Math.abs(m.matrixWorld.determinant()) > 1e-12) {
          // The direction keeps its length in the space of the mesh, so distances stay those of the world.
          local.origin.copy(ray.origin).applyMatrix4(inverse.copy(m.matrixWorld).invert())
          local.direction.copy(ray.direction).applyMatrix3(turn.setFromMatrix4(inverse))
          const at = scenery.reach(local, from, to)
          if (at < to) { near = at; object = m }
        }
      } else {
        caster.far = near
        o.raycast(caster, hits)
        for (const h of hits) if (h.distance < near) { near = h.distance; object = o }
        hits.length = 0
      }
    }
    for (const c of o.children) visit(c)
  }
  visit(root)
  caster.far = far
  return object && { object, point: ray.at(near, new T.Vector3()) }
}
const turn = new T.Matrix3()
