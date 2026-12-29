import { expect, it } from 'vitest'
import * as T from 'three'
import { azimuthal } from '@/engine/geo'
import { makeGlobe, toward } from '@/engine/globe'
import { makeKit } from '@/engine/kit'
import land from '@/locations/world/land.json'

it('has north up, and the spot under a camera with the same yaw and pitch', () => {
  expect(toward(90, 0).y).toBeCloseTo(1)
  const v = toward(50, 15), eye = new T.Vector3().setFromSphericalCoords(1, (40 * Math.PI) / 180, (15 * Math.PI) / 180)
  expect(v.distanceTo(eye)).toBeCloseTo(0)
})
it('lays the land all over the world, facing outwards', () => {
  const kit = makeKit(), root = new T.Group(), globe = makeGlobe(kit, root, 10, '#0000ff'), degrees = (list: number[][]) => list.map((o) => o.map((v) => v / 10))
  const others = globe.land(root, '#ffffff', degrees(land.others)), europe = globe.land(root, '#00ff00', degrees(land.europe))
  root.updateMatrixWorld(true)
  const over = (m: T.Object3D, lat: number, lon: number) => new T.Raycaster(toward(lat, lon, 30), toward(lat, lon).negate()).intersectObject(m).some((h) => h.distance < 20)
  for (const [lat, lon] of [[62, 10], [48, 2], [40, -4], [56, 40], [65, -18], [49, 32]]) { expect(over(europe, lat, lon), `${lat} ${lon}`).toBe(true); expect(over(others, lat, lon), `${lat} ${lon}`).toBe(false) }
  for (const [lat, lon] of [[72, -40], [10, 20], [62, 100], [67, -177], [40, -100], [-10, -55], [-25, 134], [-85, 0], [-86, 179], [39, 35]]) { expect(over(others, lat, lon), `${lat} ${lon}`).toBe(true); expect(over(europe, lat, lon), `${lat} ${lon}`).toBe(false) }
  for (const [lat, lon] of [[0, -30], [0, -150], [-40, 80]]) expect(over(others, lat, lon) || over(europe, lat, lon), `${lat} ${lon}`).toBe(false)
})
it('draws a continent flat without bending distances from the middle', () => {
  const at = azimuthal(53.5, 15)
  expect(Math.hypot(...at(53.5, 15))).toBeCloseTo(0)
  expect(at(63.5, 15)[1]).toBeCloseTo(-1112, 0)
})
