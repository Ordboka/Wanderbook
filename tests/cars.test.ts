import { expect, it } from 'vitest'
import * as T from 'three'
import { bake } from '@/engine/bake'
import { BODIES, fleets, picker, type Body } from '@/engine/cars'
import { makeKit } from '@/engine/kit'
import { places } from '@/core/registry'

const size = (o: T.Object3D) => { let draws = 0, corners = 0; o.traverse((m) => { if (m instanceof T.Mesh && m.geometry.attributes.position.count) { draws++; corners += m.geometry.index!.count } }); return { draws, triangles: corners / 3 } }
const built = (body: Body) => { const kit = makeKit(), root = new T.Group(), car = kit.car(root, '#ff0000', 0, 0, 0, body); bake(root); return car }

it.each(Object.keys(BODIES) as Body[])('%s costs as little as any car, and fits on the road', (body) => {
  const car = built(body), { draws, triangles } = size(car), box = new T.Box3().setFromObject(car)
  expect(draws).toBe(2)
  expect(triangles).toBeLessThan(450)
  expect(box.min.y).toBeCloseTo(0, 2)
  expect(box.max.y).toBeLessThan(0.31)
  expect(box.max.x).toBeLessThan(0.25); expect(box.min.x).toBeGreaterThan(-0.25)
  expect(box.max.z).toBeLessThan(0.125); expect(box.min.z).toBeGreaterThan(-0.125)
})

it('a few cars already have the right mix', () => {
  const pick = picker(), got = Array.from({ length: 8 }, () => pick({ swoop: 50, van: 25, hatch: 25 }))
  expect(got.filter((b) => b === 'swoop')).toHaveLength(4)
  expect(got.filter((b) => b === 'van')).toHaveLength(2)
  expect(picker()()).toBe('plain')
})

it('towns have the cars of their county, and only Sweden has A-tractors', () => {
  const cars = (path: string) => fleets.get(places.get(path)!.info)!
  expect(cars('norway/oslo/sagene')).toBe(cars('norway/oslo'))
  expect(cars('norway/oslo').swoop).toBeGreaterThan(cars('norway/finnmark').swoop!)
  for (const [path, { info }] of places) if (!path.startsWith('sweden')) expect(fleets.get(info)?.tractor ?? 0).toBe(0)
})
