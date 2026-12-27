import { expect, it } from 'vitest'
import { map } from '@/engine/geo'

it('puts real places where they belong', () => {
  const at = map({ center: [59.913, 10.74], perKm: 6, near: 1, far: 0.5 })
  expect(at(59.913, 10.74)).toEqual([0, 0])
  const [x, z] = at(59.9175, 10.727) // the palace: west and north of the centre
  expect(x).toBeLessThan(0)
  expect(z).toBeLessThan(0)
  const near = Math.hypot(...at(59.922, 10.74)), far = Math.hypot(...at(59.931, 10.74))
  expect(near).toBeCloseTo(6 * 0.995, 1)
  expect(far).toBeCloseTo(6 * (1 + 0.99 * 0.5), 1)
  expect(at.turn([59.91, 10.74], [59.9, 10.74])).toBeCloseTo(0) // facing south is facing the camera
  expect(at.turn([59.913, 10.74], [59.913, 10.76])).toBeCloseTo(Math.PI / 2)
})
