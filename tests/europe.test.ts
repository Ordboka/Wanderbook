import { expect, it } from 'vitest'
import { countries, places } from '@/core/registry'
import data from '@/locations/europe/countries.json'
import { continents } from '@/ui/continents'

const EUROPE = `Albania Andorra Austria Belarus Belgium Bosnia_and_Herzegovina Bulgaria Croatia Cyprus Czechia Denmark Estonia Finland France Germany Greece Hungary Iceland Ireland Italy Kosovo Latvia Liechtenstein Lithuania Luxembourg Malta Moldova Monaco Montenegro Netherlands North_Macedonia Poland Portugal Romania Russia San_Marino Serbia Slovakia Slovenia Spain Sweden Switzerland Turkey Ukraine United_Kingdom Vatican_City`.split(/\s+/).map((n) => n.replaceAll('_', ' ').toUpperCase())
it('names every country in Europe once, but Norway, which has a sign', () => {
  const names = data.names.map(([text]) => String(text).replace('\n', ' '))
  expect(EUROPE.filter((n) => !names.includes(n))).toEqual([])
  expect(new Set(names).size).toBe(names.length)
})
it('gives every country a flag and every continent a sign', () => {
  for (const c of countries) expect(c.arms, c.path).toBeDefined()
  for (const p of places.values()) if (p.info.kind === 'continent') expect(continents[p.path], p.path).toContain('<svg')
  expect(Object.keys(continents)).toHaveLength(7)
})
