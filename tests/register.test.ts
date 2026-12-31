import { expect, it } from 'vitest'
import { family, places, read, world } from '@/core/registry'
import { listed, register, visible, type Spread } from '@/ui/register'

const spreads: Spread[] = [{}, ...family(world).flatMap((place): Spread[] => [
  { place },
  ...Object.keys(place.info.sights ?? {}).map((id) => ({ place, id, kind: 'sight' as const })),
  ...Object.keys(place.info.secrets).map((id) => ({ place, id, kind: 'secret' as const })),
]), {}]
const early = register(spreads)
await Promise.all([...places.values()].map(read))
const all = register(spreads), line = (name: string, from = all) => from.find((l) => l.name === name)

it('lists people by their last name, but not kings, saints and things with a year', () => {
  const as = (name: string, when?: string) => listed({ name, when })
  expect(as('Edvard Munch', 'Painter, 1863–1944')).toBe('Munch, Edvard')
  expect(as('Leif Erikson', 'Explorer, about 970–1020')).toBe('Erikson, Leif')
  expect(as('Mari Boine', 'Singer, born 1956')).toBe('Boine, Mari')
  expect(as('King Haakon VII', 'King of Norway, 1905–1957')).toBe('Haakon VII, King')
  expect(as('Saint Olav', 'Viking king, about 995–1030')).toBe('Olav, Saint')
  for (const [name, when] of [['Harald Fairhair', 'King, about 850–932'], ['Christian Frederik', 'King of Norway for five months, 1786–1848'], ['Charles XII of Sweden', 'King and soldier, 1682–1718'], ['Norway under occupation', '1940–1945'], ['The Olsen Gang', 'Film comedies, 1969–1999'], ['Art Nouveau, or Jugendstil', 'The fashion of about 1890–1910'], ['Tirpitz', 'German battleship, 1939–1944']]) expect(as(name, when)).toBe(name)
})
it('has every place, under every name it has', () => {
  for (const p of places.values()) expect(line(p.info.name.replace(/^The /, ''))?.refs.some((r) => r.spread.place === p && !r.spread.id), p.path).toBe(true)
  expect(line('Norge')!.refs).toEqual(line('Norway')!.refs.filter((r) => !r.spread.id))
})
it('is in alphabetical order, whatever the accents, and each name is there once', () => {
  const letters = [...new Set(all.map((l) => l.letter))]
  expect(letters).toEqual([...letters].sort())
  expect(new Set(all.map((l) => l.sort)).size).toBe(all.length)
  expect(line('Ålesund')!.letter).toBe('A')
  expect(line('Akerselva')).toMatchObject({ article: 'The', letter: 'A' })
})
it('finds what the stories mention', () => {
  expect(line('Munch, Edvard')!.refs.length).toBeGreaterThan(5)
  for (const name of ['Trolls', 'Reindeer', 'Brown cheese', 'Vikings']) expect(line(name)?.refs.length, name).toBeGreaterThan(1)
})
it('keeps a secret until it is found', () => {
  const fresh = visible(all, () => false)
  for (const l of fresh) for (const r of l.refs) expect(r.spread.kind, l.name).not.toBe('secret')
  expect(line('Munch, Edvard', fresh)).toBeUndefined()
  const one = spreads.findIndex((s) => s.kind === 'secret'), then = visible(all, (s) => s === spreads[one]), { place, id } = spreads[one]
  expect(then.some((l) => l.refs.some((r) => r.at === one))).toBe(true)
  expect(then.length).toBeGreaterThan(fresh.length)
  expect(place!.info.secrets[id!]).toBeDefined()
})
it('has the names before the texts are there', () => {
  expect(line('Bryggen', early)).toBeDefined()
  expect(line('Munch, Edvard', early)).toBeUndefined()
})
