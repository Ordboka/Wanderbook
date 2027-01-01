import { expect, it } from 'vitest'
import { Sparks } from '@/engine/sparks'

it('only submits occupied particle slots and reuses them after a burst', () => {
  const sparks = new Sparks(8)
  expect(sparks.mesh.count).toBe(0)
  sparks.burst([0, 0, 0], { n: 2, life: 1 })
  sparks.update(0.1)
  expect(sparks.mesh.count).toBe(2)
  sparks.burst([0, 0, 0], { n: 9, life: 1 })
  sparks.update(0.1)
  expect(sparks.mesh.count).toBe(8)
  sparks.update(2)
  expect(sparks.mesh.count).toBe(0)
  sparks.burst([0, 0, 0], { n: 1 })
  sparks.update(0.1)
  expect(sparks.mesh.count).toBe(1)
})
