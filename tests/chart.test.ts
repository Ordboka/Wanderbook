import { expect, it } from 'vitest'
import { places } from '@/core/registry'
import { continents } from '@/ui/continents'
import seven from '@/ui/continents.json'
import europe from '@/ui/europe.json'

const over = (rings: number[][], lat: number, lon: number) => rings.some((r) => {
  let odd = false
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > lat !== r[j + 1] > lat && lon < r[j] + ((lat - r[j + 1]) / (r[i + 1] - r[j + 1])) * (r[i] - r[j])) odd = !odd
  return odd
})
it('has every continent on the map of the world, each in its own place', () => {
  expect(Object.keys(seven).sort()).toEqual(Object.keys(continents).sort())
  const at = (lat: number, lon: number) => Object.entries(seven).filter(([, rings]) => over(rings, lat * 10, lon * 10)).map(([name]) => name)
  for (const [lat, lon, name] of [[48, 2, 'europe'], [56, 40, 'europe'], [62, 100, 'asia'], [67, 183, 'asia'], [39, 35, 'asia'], [10, 20, 'africa'], [72, -40, 'north-america'], [40, -100, 'north-america'], [4, -53, 'south-america'], [-25, 134, 'oceania'], [-85, 0, 'antarctica'], [-85, 185, 'antarctica']] as const) expect(at(lat, lon), `${lat} ${lon}`).toEqual([name])
  expect(at(0, -30)).toEqual([])
})
it('has every place on the map it is chosen from', () => {
  for (const { path, info } of places.values()) {
    if (info.kind === 'continent') expect(seven).toHaveProperty(path)
    if (info.within === 'europe') expect(europe.countries, path).toHaveProperty(info.code!)
  }
})
