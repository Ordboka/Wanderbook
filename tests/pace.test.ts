import { expect, test } from 'vitest'
import { DETAIL, Pace } from '../src/engine/pace'

const least = DETAIL.length - 1
/** `seconds` of frames, on a device that needs `ms(level)` for each. Returns the levels it went through. */
function run(pace: Pace, seconds: number, ms: (level: number) => number) {
  const levels = [pace.level]
  for (let t = 0; t < seconds * 1000;) { const d = ms(pace.level); t += d; if (pace.frame(d)) levels.push(pace.level) }
  return levels
}

test('a quick device keeps all the detail', () => expect(run(new Pace(), 60, () => 16.7)).toEqual([0]))
test('a slow one gets less, and no less than it needs', () => {
  expect(run(new Pace(), 60, (level) => [40, 20, 12][level])).toEqual([0, 1])
  expect(run(new Pace(), 60, (level) => [90, 60, 35, 28][level])).toEqual([0, least - 1])
})
test('where less detail does not help, it comes back and stays', () => expect(run(new Pace(), 60, () => 33.3)).toEqual([0, 1, least - 1, 0]))
test('a hiccup or a hidden page is not a slow device', () => {
  let i = 0
  expect(run(new Pace(), 60, () => (i++ % 20 ? 16.7 : 180))).toEqual([0])
  expect(run(new Pace(), 600, () => (i++ % 60 ? 16.7 : 5000))).toEqual([0])
})
test('a heavier place later can take away more', () => {
  const pace = new Pace()
  run(pace, 30, (level) => [40, 20, 12][level])
  pace.again(true)
  expect(run(pace, 30, (level) => [80, 50, 30, 20][level])).toEqual([1, least - 1])
})

test('a slow scene gets a quick trial and the next map starts at native resolution', () => {
  const pace = new Pace()
  expect(run(pace, 4, level => level === least ? 40 : 85)).toEqual([0, least - 1, least])
  pace.again(true)
  expect(DETAIL[pace.level].sharp).toBe(1)
  expect(run(pace, 10, () => 16)).toEqual([least - 1])
})

test('a frame cap in one place does not disable adaptation in the next', () => {
  const pace = new Pace()
  run(pace, 12, () => 33)
  expect(pace.level).toBe(0)
  pace.again(true)
  expect(run(pace, 10, level => level === 0 ? 90 : 20)).toEqual([0, least - 1])
})

test('a single stall among short frames does not drop quality', () => {
  const pace = new Pace()
  run(pace, 1, () => 16)
  pace.frame(950)
  run(pace, 4, () => 16)
  expect(pace.level).toBe(0)
})
