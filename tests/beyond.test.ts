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
  const none = { around: [], lines: [] }
  expect(await around(places.get('norway/svalbard')!)).toEqual(none)
  expect(await around(places.get('norway')!)).toEqual(none)
})
/** Neighbourhoods have no borders on file: their scenes name the places around them. */
const AROUND: Record<string, string[]> = {
  'oslo/bjorvika': ['ekeberg', 'gronland', 'sentrum'], 'oslo/bygdoy': ['frogner', 'islands', 'sentrum'], 'oslo/ekeberg': ['bjorvika', 'gronland', 'islands'],
  'oslo/gronland': ['bjorvika', 'grunerlokka', 'sentrum', 'toyen'], 'oslo/holmenkollen': ['frogner'], 'oslo/islands': ['bjorvika', 'bygdoy', 'ekeberg', 'sentrum'],
  'oslo/sentrum': ['bjorvika', 'frogner', 'gronland', 'st-hanshaugen'], 'oslo/st-hanshaugen': ['frogner', 'grunerlokka', 'sagene', 'sentrum'], 'oslo/toyen': ['gronland', 'grunerlokka'],
  'oslo/frogner': ['bygdoy', 'holmenkollen', 'sentrum', 'st-hanshaugen'], 'oslo/grunerlokka': ['gronland', 'sagene', 'st-hanshaugen', 'toyen'], 'oslo/sagene': ['grunerlokka', 'st-hanshaugen'],
}
test.each(Object.entries(AROUND))('%s shows the places around it', async (name, next) => {
  const place = places.get(`norway/${name}`)!, world = new World(place.info, await place.scene(), [], silence, await around(place)), city = place.parent!.path
  expect(world.neighbours.map((n) => n.path).sort()).toEqual(next.map((n) => `${city}/${n}`))
  for (const n of world.neighbours) for (const { x, z } of n.spots) expect(world.whose(x, z)).toBe(n.path)
  for (const s of world.sights) if (!s.on) expect(world.whose(s.at.x, s.at.z), s.id).toBeUndefined()
  world.dispose()
}, 60_000)
