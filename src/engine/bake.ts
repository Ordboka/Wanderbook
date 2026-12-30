import * as T from 'three'

// Melts the still pieces of a scene into a few meshes, so a crowded street costs a phone only a
// handful of draws. Groups marked live keep moving, and are baked inside themselves.
export const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
const isPlain = (m: T.Material) => m.userData.plain === true

export function bake(parent: T.Object3D) {
  // Props that wait for their cue are often scaled to nothing. Nothing cannot be undone, so they are melted at full size.
  const { scale } = parent, waiting = scale.clone()
  if (!(scale.x * scale.y * scale.z)) scale.set(scale.x || 1, scale.y || 1, scale.z || 1)
  parent.updateMatrixWorld(true)
  const home = parent.matrixWorld.clone().invert()
  const groups = new Map<T.Material, T.Mesh[]>()
  const live: T.Object3D[] = [], kinds = new Map<T.Mesh, string>()
  const visit = (o: T.Object3D, is = '') => {
    if (o.userData.live) return void live.push(o)
    is = o.userData.is ?? is
    if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && !o.userData.keep) {
      const m = o.material as T.Material, target = isPlain(m) ? paint : m
      if (!groups.has(target)) groups.set(target, [])
      groups.get(target)!.push(o)
      kinds.set(o, is || (o.geometry.attributes.color ? 'ground' : walls(o) ? 'walls' : ''))
    }
    o.children.forEach((c) => visit(c, is))
  }
  parent.children.forEach((c) => visit(c))

  const v = new T.Vector3(), n = new T.Matrix3(), at = new T.Matrix4()
  const merged: T.Mesh[] = []
  for (const [material, list] of groups) {
    let count = 0, length = 0
    const uv = !!(material as T.MeshBasicMaterial).map
    for (const { geometry: g } of list) { count += g.attributes.position.count; length += g.index?.count ?? g.attributes.position.count }
    const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), index = new Uint32Array(length)
    const col = material === paint ? new Float32Array(count * 3) : null, uvs = uv ? new Float32Array(count * 2) : null
    /** What is what in the melted mesh, for whoever taps it: up to which corner, and the name. */
    const what: [end: number, is: string][] = []
    let p = 0, k = 0
    for (const o of list) {
      const g = o.geometry, a = g.attributes.position, b = g.attributes.normal, own = g.attributes.color, c = (o.material as T.MeshStandardMaterial).color
      at.multiplyMatrices(home, o.matrixWorld)
      n.getNormalMatrix(at)
      const mirrored = at.determinant() < 0
      for (let j = 0; j < a.count; j++) {
        v.fromBufferAttribute(a, j).applyMatrix4(at).toArray(pos, (p + j) * 3)
        v.fromBufferAttribute(b, j).applyMatrix3(n).normalize().toArray(nor, (p + j) * 3)
        if (col) own ? v.fromBufferAttribute(own, j).toArray(col, (p + j) * 3) : c.toArray(col, (p + j) * 3)
        if (uvs) { uvs[(p + j) * 2] = g.attributes.uv.getX(j); uvs[(p + j) * 2 + 1] = g.attributes.uv.getY(j) }
      }
      const total = g.index?.count ?? a.count
      for (let j = 0; j < total; j++) {
        const s = mirrored ? j - (j % 3) + [0, 2, 1][j % 3] : j
        index[k++] = p + (g.index ? g.index.getX(s) : s)
      }
      p += a.count
      const is = kinds.get(o)!, last = what.at(-1)
      if (last?.[1] === is) last[0] = k; else what.push([k, is])
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(nor, 3))
    if (col) g.setAttribute('color', new T.BufferAttribute(col, 3))
    if (uvs) g.setAttribute('uv', new T.BufferAttribute(uvs, 2))
    g.setIndex(new T.BufferAttribute(index, 1))
    g.userData.what = what
    const m = new T.Mesh(g, material)
    m.castShadow = m.receiveShadow = !(material instanceof T.MeshBasicMaterial) && !material.transparent
    merged.push(m)
  }
  // Meshes cannot simply be dropped: something live may hang inside them.
  for (const list of groups.values()) for (const o of list) o.children.length ? (o.geometry = empty) : o.removeFromParent()
  merged.forEach((m) => parent.add(m))
  live.forEach(bake)
  scale.copy(waiting)
}
/** A box as big as a house is most likely a part of one. */
function walls({ geometry: g, matrixWorld }: T.Mesh) {
  if (g.type !== 'BoxGeometry' && g.type !== 'ExtrudeGeometry') return false
  if (!g.boundingBox) g.computeBoundingBox()
  const { x, y, z } = box.copy(g.boundingBox!).applyMatrix4(matrixWorld).getSize(size)
  return Math.min(x, y, z) > 0.2
}
const box = new T.Box3(), size = new T.Vector3()
const empty = new T.BufferGeometry()
empty.setAttribute('position', new T.Float32BufferAttribute([], 3))
