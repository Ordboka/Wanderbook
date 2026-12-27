import { expect, it } from 'vitest'
import * as T from 'three'
import { bake } from '@/engine/bake'
import { makeKit } from '@/engine/kit'

it('a prop that waits at size zero keeps its shape', () => {
  const kit = makeKit(), root = new T.Group(), prop = kit.live(root, 5, 1, 2), arm = kit.live(prop, 0, 1, 0)
  kit.box(prop, '#ff0000', 1, 2, 1, 0.5, 0, 0)
  kit.box(arm, '#00ff00', 0.2, 0.2, 0.2, 1, 0, 0)
  prop.scale.setScalar(0)
  bake(root)
  expect(prop.scale.x).toBe(0)
  prop.scale.setScalar(1)
  root.updateMatrixWorld(true)
  const box = new T.Box3().setFromObject(prop)
  for (const [i, v] of [5, 1, 1.5].entries()) expect(box.min.getComponent(i)).toBeCloseTo(v)
  for (const [i, v] of [6.1, 3, 2.5].entries()) expect(box.max.getComponent(i)).toBeCloseTo(v)
})
