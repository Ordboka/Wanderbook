import { describe, expect, test } from 'vitest'
import { decode, encode, Progress, type Found } from '@/core/progress'
import { journeys, region } from '@/core/registry'
import { JOURNEYS, earned, legs, punch, travelled } from '@/core/tickets'
import { homeward } from '@/core/voyage'

const store = () => { let kept: Found = new Map(); return { load: async () => kept, save: async (found: Found) => void (kept = new Map(found)) } }
const pick = (id: string) => journeys().find(({ voyage }) => voyage.id === id)!.voyage

describe('tickets', () => {
  test('they are kept by country, those inside a town too', () => {
    const where = Object.fromEntries(journeys().map((j) => [j.voyage.id, region(j).path]))
    expect(where).toMatchObject({ coast: 'norway', bergen: 'norway', 'tram-oslo': 'norway' })
  })
  test('every leg has a name of its own that a cookie can hold, and it is the same both ways', () => {
    for (const { voyage } of journeys()) {
      const all = legs(voyage)
      expect(all).toHaveLength(voyage.stops.length - 1)
      expect(new Set(all).size).toBe(all.length)
      for (const leg of all) expect(leg).toMatch(/^[a-z]{2,}-[a-z]{2,}$/)
      expect(legs(homeward(voyage))).toEqual(all)
    }
  })
  test('one for whoever has done every leg, in any order and either way, and only once', () => {
    const progress = new Progress(store()), out = pick('bergen'), home = homeward(out), last = out.stops.length - 1
    expect(punch(progress, home, last)).toBe(false) // the first leg, on the way home
    expect(travelled(progress, out)).toEqual([true, ...Array(last - 1).fill(false)])
    for (let stop = last; stop > 2; stop--) expect(punch(progress, out, stop)).toBe(false)
    expect(earned(progress, out)).toBeUndefined()
    expect(punch(progress, out, 2)).toBe(true)
    expect(earned(progress, home)).toBeInstanceOf(Date)
    expect(punch(progress, out, 1)).toBe(false)
  })
  test('a ticket stays when the journey gets another stop', () => {
    const progress = new Progress(store()), roros = pick('roros')
    roros.stops.slice(1).forEach((_, i) => punch(progress, roros, i + 1))
    const longer = { ...roros, stops: [...roros.stops.slice(0, 1), { ...roros.stops[1], port: 'Lillestrøm' }, ...roros.stops.slice(1)] }
    expect(travelled(progress, longer).every(Boolean)).toBe(true)
  })
  test('they survive the cookies, and all of them fit in one', () => {
    const progress = new Progress(store())
    for (const { voyage } of journeys()) voyage.stops.slice(1).forEach((_, i) => punch(progress, voyage, i + 1))
    const jar = encode(progress.all())
    expect([...jar.keys()]).toEqual([`wb_${JOURNEYS.slice(0, -1)}`])
    expect(decode([...jar].map(([k, v]) => `${k}=${v}`).join('; '))).toEqual(progress.all())
  })
})
