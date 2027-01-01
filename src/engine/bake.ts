import * as T from 'three'

// Melts the still pieces of a scene into a few meshes, so a crowded street costs a phone only a
// handful of draws. Groups marked live keep moving, and are baked inside themselves.
export const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
const isPlain = (m: T.Material) => m.userData.plain === true

/** The bare numbers of an attribute: asking for them one by one takes three times as long. */
const bare = (a: T.BufferAttribute | T.InterleavedBufferAttribute): ArrayLike<number> => {
  if (!(a instanceof T.InterleavedBufferAttribute) && !a.normalized && a.itemSize === 3) return a.array
  const out = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { out[i * 3] = a.getX(i); out[i * 3 + 1] = a.getY(i); out[i * 3 + 2] = a.getZ(i) } return out
}

export function bake(parent: T.Object3D) {
  // Props that wait for their cue are often scaled to nothing. Nothing cannot be undone, so they are melted at full size.
  const { scale } = parent, waiting = scale.clone()
  if (!(scale.x * scale.y * scale.z)) scale.set(scale.x || 1, scale.y || 1, scale.z || 1)
  parent.updateMatrixWorld(true)
  const home = parent.matrixWorld.clone().invert()
  const groups = new Map<T.Material, T.Mesh[]>()
  const live: T.Object3D[] = []
  const visit = (o: T.Object3D) => {
    if (o.userData.live) return void live.push(o)
    if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && !o.userData.keep) {
      const m = o.material as T.Material, target = isPlain(m) ? paint : m
      if (!groups.has(target)) groups.set(target, [])
      groups.get(target)!.push(o)
    }
    o.children.forEach(visit)
  }
  parent.children.forEach(visit)

  const n = new T.Matrix3(), at = new T.Matrix4()
  const merged: T.Mesh[] = []
  for (const [material, list] of groups) {
    let count = 0, length = 0
    const uv = !!(material as T.MeshBasicMaterial).map
    for (const { geometry: g } of list) { count += g.attributes.position.count; length += g.index?.count ?? g.attributes.position.count }
    const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), index = count < 65536 ? new Uint16Array(length) : new Uint32Array(length)
    const col = material === paint ? new Float32Array(count * 3) : null, uvs = uv ? new Float32Array(count * 2) : null
    let p = 0, k = 0
    for (const o of list) {
      const g = o.geometry, a = g.attributes.position, b = g.attributes.normal, own = g.attributes.color && bare(g.attributes.color), P = bare(a), N = bare(b), c = (o.material as T.MeshStandardMaterial).color
      at.multiplyMatrices(home, o.matrixWorld)
      n.getNormalMatrix(at)
      const mirrored = at.determinant() < 0
      // Written out, because every point of every place comes through here before anybody sees it.
      const e = at.elements, m = n.elements
      for (let j = 0, q = 0, i = p * 3; j < a.count; j++, q += 3, i += 3) {
        const x = P[q], y = P[q + 1], z = P[q + 2], s = N[q], t = N[q + 1], u = N[q + 2]
        const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15])
        pos[i] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w
        pos[i + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w
        pos[i + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w
        const nx = m[0] * s + m[3] * t + m[6] * u, ny = m[1] * s + m[4] * t + m[7] * u, nz = m[2] * s + m[5] * t + m[8] * u, long = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
        nor[i] = nx * long; nor[i + 1] = ny * long; nor[i + 2] = nz * long
        if (col) { if (own) { col[i] = own[q]; col[i + 1] = own[q + 1]; col[i + 2] = own[q + 2] } else { col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b } }
        if (uvs) { uvs[(p + j) * 2] = g.attributes.uv.getX(j); uvs[(p + j) * 2 + 1] = g.attributes.uv.getY(j) }
      }
      const total = g.index?.count ?? a.count, ix = g.index?.array
      for (let j = 0; j < total; j++) {
        const s = mirrored && j % 3 ? j + 3 - 2 * (j % 3) : j
        index[k++] = p + (ix ? ix[s] : s)
      }
      p += a.count
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(nor, 3))
    if (col) g.setAttribute('color', new T.BufferAttribute(col, 3))
    if (uvs) g.setAttribute('uv', new T.BufferAttribute(uvs, 2))
    g.setIndex(new T.BufferAttribute(index, 1))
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
const empty = new T.BufferGeometry()
empty.setAttribute('position', new T.Float32BufferAttribute([], 3))
