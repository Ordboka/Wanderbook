import * as T from 'three'
import { expect, test } from 'vitest'
import { first } from '@/engine/pick'

/** A bumpy hill of 5000 triangles, big enough to be sorted. */
function hill(side: T.Side = T.FrontSide) {
  const g = new T.PlaneGeometry(10, 10, 50, 50).rotateX(-Math.PI / 2), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 1.3) * Math.cos(p.getZ(i)) * 1.5)
  return new T.Mesh(g, new T.MeshBasicMaterial({ side }))
}
/** Looks from all around, also from below, and wants what three.js finds. */
function same(root: T.Object3D) {
  root.updateMatrixWorld(true)
  const ray = new T.Raycaster(), from = new T.Vector3(), to = new T.Vector3()
  let met = 0
  for (let i = 0; i < 300; i++) {
    from.setFromSphericalCoords(20, ((i * 0.618) % 1) * Math.PI, i * 2.4)
    // Never right at the rim: there rounding decides, for three.js too.
    to.set(((i * 0.755) % 1) * 9.9 - 4.93, 0, ((i * 0.57) % 1) * 9.9 - 4.93)
    ray.set(from, to.sub(from).normalize())
    const a = ray.intersectObject(root)[0], b = first(root, ray)
    expect(b?.object).toBe(a?.object)
    if (a) { met++; expect(b!.point.distanceTo(a.point)).toBeLessThan(1e-3) }
  }
  expect(met).toBeGreaterThan(50)
}

test.each([['one side', T.FrontSide], ['both sides', T.DoubleSide], ['the back', T.BackSide]])('finds what three.js finds: %s', (_, side) => same(hill(side)))

test('also after it moved, turned, and was scaled or mirrored', () => {
  const root = new T.Group(), a = hill(), b = hill()
  root.add(a, b)
  same(root)
  a.position.set(2, 1, 0); a.rotation.set(0.3, 1, 0.2); a.scale.set(0.5, 2, 0.7)
  b.position.y = -2; b.scale.x = -1
  same(root)
})

test('looks past what is hidden, a ghost or skipped, but not past what hangs in a ghost', () => {
  const root = new T.Group(), low = hill(), high = hill(), ray = new T.Raycaster(new T.Vector3(0.1, 20, 0.1), new T.Vector3(0, -1, 0))
  high.position.y = 5
  root.add(low, high)
  root.updateMatrixWorld(true)
  expect(first(root, ray)!.object).toBe(high)
  expect(first(root, ray, high)!.object).toBe(low)
  high.userData.ghost = true
  expect(first(root, ray)!.object).toBe(low)
  const small = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial())
  high.add(small); root.updateMatrixWorld(true)
  expect(first(root, ray)!.object).toBe(small)
  high.visible = false
  expect(first(root, ray)!.object).toBe(low)
})

test('sees that the shape has changed', () => {
  const m = hill(), p = m.geometry.attributes.position as T.BufferAttribute, ray = new T.Raycaster(new T.Vector3(0.1, 20, 0.1), new T.Vector3(0, -1, 0))
  const before = first(m, ray)!.point.y
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 3)
  p.needsUpdate = true
  m.geometry.computeBoundingSphere()
  expect(first(m, ray)!.point.y).toBeCloseTo(before + 3)
})
