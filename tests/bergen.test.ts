import { expect, it } from 'vitest'
import { clearance, walkable } from '@/locations/norway/vestland/bergen/pavement'
import { BergenDay } from '@/locations/norway/vestland/bergen/city'

function advance(city: BergenDay, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) city.step(0.05)
}

it('a delayed catch changes who buys fish and who goes uphill instead', () => {
  const early = new BergenDay(() => 0.5, 0), late = new BergenDay(() => 0.5, 40)
  for (const city of [early, late]) {
    city.stock.market = 0
    advance(city, 30)
  }
  expect(late.events.some(line => line.includes('Odd left the fish queue'))).toBe(true)
  expect(early.people[8].served).toBeGreaterThan(late.people[8].served)
})

it('runs several days without losing customers, duplicating queues or overselling', () => {
  const city = new BergenDay(() => 0.37)
  for (let s = 0; s < 540; s++) {
    advance(city, 1)
    const queue = [...city.queues.market, ...city.queues.bakery]
    expect(new Set(queue).size).toBe(queue.length)
    expect(Math.min(city.stock.market, city.stock.bakery)).toBeGreaterThanOrEqual(0)
    expect(city.rain).toBeGreaterThanOrEqual(0)
    expect(city.rain).toBeLessThanOrEqual(1)
  }
  expect(city.people.every(p => p.visits > 8)).toBe(true)
})

it('keeps feet on the pavement and leaves room for other residents at every step', () => {
  for (let seed = 1; seed <= 5; seed++) {
    let state = seed
    const city = new BergenDay(() => (state = state * 16807 % 2147483647) / 2147483647)
    let nearest = Infinity
    for (let i = 0; i < 7200; i++) {
      city.step(0.05)
      for (const p of city.people) {
        if (p.inside) continue
        if (!walkable(p.x, p.z)) throw Error(p.name + ' off the pavement at ' + city.clock)
        for (const q of city.people) {
          if (q.id >= p.id || q.inside) continue
          nearest = Math.min(nearest, Math.hypot(p.x - q.x, p.z - q.z))
        }
      }
    }
    expect(nearest).toBeGreaterThanOrEqual(clearance - 1e-6)
    for (const p of city.people) expect(p.visits, p.name).toBeGreaterThan(5)
  }
})
