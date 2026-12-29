// What a map shows of the places next door is checked in places/check.ts, for every place.
import { expect, test } from 'vitest'
import { around, places } from '@/core/registry'

test('places without a border have no neighbours', async () => {
  expect((await around(places.get('norway/svalbard')!)).around.map((n) => [n.path, n.above])).toEqual([['norway', true]]) // only the way back
  expect(await around(places.get('world')!)).toEqual({ around: [], lines: [] })
})
