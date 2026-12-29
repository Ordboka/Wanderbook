// The county maps show the counties next door. Tapping those goes there.
import { expect, test } from 'vitest'
import { around, places } from '@/core/registry'
import type { Sound } from '@/engine/sound'
import { World } from '@/engine/world'

const silence = new Proxy({}, { get: () => () => 0 }) as Sound
const NEXT: Record<string, string[]> = {
  agder: ['rogaland', 'telemark'], telemark: ['agder', 'buskerud', 'vestfold'], buskerud: ['akershus', 'innlandet', 'telemark', 'vestfold', 'vestland'],
  akershus: ['buskerud', 'innlandet', 'oslo', 'ostfold', 'vestfold'], innlandet: ['akershus', 'buskerud', 'more-romsdal', 'trondelag', 'vestland'], rogaland: ['agder', 'vestland'],
  oslo: ['akershus', 'buskerud'], 'more-romsdal': ['innlandet', 'trondelag', 'vestland'],
  vestland: ['buskerud', 'innlandet', 'more-romsdal', 'rogaland', 'telemark'], trondelag: ['innlandet', 'more-romsdal', 'nordland'],
  ostfold: ['akershus'], vestfold: ['akershus', 'buskerud', 'telemark'],
  nordland: ['troms', 'trondelag'], troms: ['finnmark', 'nordland'], finnmark: ['troms'],
}
test.each(Object.entries(NEXT))('%s shows its neighbours', async (name, next) => {
  const place = places.get(`norway/${name}`)!, nextDoor = await around(place), def = await place.scene()
  const world = new World(place.info, def, [], silence, nextDoor), found = world.neighbours.map((n) => n.path.slice('norway/'.length))
  expect(found.sort()).toEqual(next)
  for (const n of world.neighbours) for (const { x, z } of n.spots) expect(world.whose(x, z)).toBe(n.path)
  // Nothing of our own sends anybody away.
  for (const child of place.children) if (child.info.coords) { const { x, z } = world.where(...child.info.coords); expect(world.whose(x, z), child.path).toBeUndefined() }
  for (const s of world.sights) if (!s.on) expect(world.whose(s.at.x, s.at.z), s.id).toBeUndefined()
  world.dispose()
}, 60_000)
test('places without a border have no neighbours', async () => {
  expect((await around(places.get('norway/svalbard')!)).around.map((n) => [n.path, n.above])).toEqual([['norway', true]]) // only the way back
  expect(await around(places.get('world')!)).toEqual({ around: [], lines: [] })
})
test.each([['norway', 'europe'], ['europe', 'world']])('the pale land on the map of %s leads back to %s', async (path, back) => {
  const place = places.get(path)!, world = new World(place.info, await place.scene(), [], silence, await around(place))
  expect(world.neighbours.map((n) => n.path)).toEqual([back])
  for (const { x, z } of world.neighbours[0].spots) expect(world.whose(x, z)).toBe(back)
  for (const child of place.children) if (child.info.coords) { const { x, z } = world.where(...child.info.coords); expect(world.whose(x, z), child.path).toBeUndefined() }
  // One of Norway's sights is the border itself. A tap there finds the sight first.
  for (const s of world.sights) if (!s.on && s.id !== 'border') expect(world.whose(s.at.x, s.at.z), s.id).toBeUndefined()
  world.dispose()
}, 60_000)
/** Neighbourhoods have no borders on file: their scenes name the places around them. Grey land that is nobody's leads back to the city. */
const AROUND: Record<string, string[]> = {
  'oslo/bjorvika': ['ekeberg', 'gronland', 'sentrum'], 'oslo/bygdoy': ['frogner', 'islands', 'sentrum'], 'oslo/ekeberg': ['bjorvika', 'gronland', 'islands'],
  'oslo/gronland': ['bjorvika', 'grunerlokka', 'sentrum', 'toyen'], 'oslo/holmenkollen': ['frogner'], 'oslo/islands': ['bjorvika', 'bygdoy', 'ekeberg', 'sentrum'],
  'oslo/sentrum': ['bjorvika', 'frogner', 'gronland', 'st-hanshaugen'], 'oslo/st-hanshaugen': ['frogner', 'grunerlokka', 'sagene', 'sentrum'], 'oslo/toyen': ['gronland', 'grunerlokka'],
  'trondelag/trondheim/midtbyen': ['bakklandet', 'gloshaugen'], 'trondelag/trondheim/bakklandet': ['gloshaugen', 'midtbyen'], 'trondelag/trondheim/gloshaugen': ['bakklandet', 'midtbyen'],
  'oslo/frogner': ['bygdoy', 'holmenkollen', 'sentrum', 'st-hanshaugen'], 'oslo/grunerlokka': ['gronland', 'sagene', 'st-hanshaugen', 'toyen'], 'oslo/sagene': ['grunerlokka', 'st-hanshaugen'],
}
test.each(Object.entries(AROUND))('%s shows the places around it', async (name, next) => {
  const place = places.get(`norway/${name}`)!, world = new World(place.info, await place.scene(), [], silence, await around(place)), city = place.parent!.path
  expect(world.neighbours.map((n) => n.path).filter((p) => p !== city).sort()).toEqual(next.map((n) => `${city}/${n}`))
  for (const n of world.neighbours) for (const { x, z } of n.spots) expect(world.whose(x, z)).toBe(n.path)
  for (const s of world.sights) if (!s.on) expect(world.whose(s.at.x, s.at.z), s.id).toBeUndefined()
  world.dispose()
}, 60_000)
/** Every other place stands in the grey land of the place it is a part of, and that is the way back. */
const small = [...places.values()].filter((p) => p.path.split('/').length > 2 && !p.path.startsWith('norway/oslo/'))
test.each(small.map((p) => p.path))('%s has grey land around it that leads back', async (path) => {
  const place = places.get(path)!, def = await place.scene(), world = new World(place.info, def, [], silence, await around(place)), back = world.neighbours.find((n) => n.path === place.parent!.path)
  expect(def.outside, 'outside').toBeDefined()
  expect(back?.spots.length, 'grey land').toBeGreaterThan(0)
  for (const n of world.neighbours) for (const { x, z } of n.spots) expect(world.whose(x, z)).toBe(n.path)
  for (const s of world.sights) if (!s.on) expect(world.whose(s.at.x, s.at.z), s.id).toBeUndefined()
  world.dispose()
}, 60_000)
