import { expect, it } from 'vitest'
import { countryName, ownName, type Country } from '@/core/language'
import { countries, places } from '@/core/registry'
import data from '@/locations/europe/countries.json'
import { continents } from '@/ui/continents'

const EUROPE = `AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL PL PT RO RS RU SE SI SK SM TR UA VA XK`.split(' ')
it('names every country in Europe once, but those with a page, which have a sign', () => {
  const codes = data.names.map(([code]) => String(code))
  const signs = countries.map((c) => c.info.code as string)
  expect(EUROPE.filter((c) => !codes.includes(c) && !signs.includes(c))).toEqual([])
  expect(new Set(codes).size).toBe(codes.length)
  expect(codes.filter((c) => signs.includes(c))).toEqual([])
})
it('writes them as they do at home', () => {
  const written = Object.fromEntries(data.names.map(([code, text]) => [code, text]))
  expect(written).toMatchObject({ GR: 'ΕΛΛΑΔΑ', UA: 'УКРАЇНА', TR: 'TÜRKİYE', GE: 'საქართველო', DE: 'DEUTSCHLAND' })
  // Whoever changes a name has to run `npm run world`.
  const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}|[\s·]/gu, '').replaceAll('ı', 'i').replaceAll('ς', 'σ')
  for (const [code, text] of Object.entries(written)) expect(plain(String(text)), code).toBe(plain(ownName({ name: '', code: code as Country }).text))
})
it('knows every country on the map in the language of the visitor', () => {
  for (const { name, code } of data.countries) expect(code && countryName(code), name).toMatch(/^\p{Lu}\p{L}{2}/u)
  expect(countryName('GR')).toBe('Greece')
  for (const { info, path } of countries) { expect(info.code, path).toBeDefined(); expect(countryName(info.code!), path).toBe(info.name) }
})
it('gives every country a flag and every continent a sign', () => {
  for (const c of countries) expect(c.arms, c.path).toBeDefined()
  for (const p of places.values()) if (p.info.kind === 'continent') expect(continents[p.path], p.path).toContain('<svg')
  expect(Object.keys(continents)).toHaveLength(7)
})
