import { expect, it } from 'vitest'
import { forecast } from '@/locations/norway/vestland/bergen/harbour'

it('Bergen showers arrive and clear without requiring a real calendar date', () => {
  expect([0, 8, 14, 29, 38, 78].map(t => forecast(t, 0, false))).toEqual([0, expect.any(Number), 1, expect.any(Number), 0, 1])
  expect(forecast(8, 0, false)).toBeGreaterThan(0)
  expect(forecast(29, 0, false)).toBeLessThan(1)
  expect(forecast(14, 0, true)).toBe(0)
  expect(forecast(14, 1, false)).toBe(0)
  expect(forecast(0, 2, false)).toBe(1)
  expect(forecast(0, 3, false)).toBe(1)
})
