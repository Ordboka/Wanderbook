import { expect, test } from 'vitest'
import { DOT, arrange, type Box, type Spot } from '@/engine/labels'

const door = (x: number, y: number, w = 150): Spot => ({ x, y, w, side: 0 })

test('names with room sit above their rings', () => {
  expect(arrange([door(200, 200), door(600, 200)], [], 1000)).toEqual([0, 0])
})
test('a label makes way for the ring of a place that has no room for its own', () => {
  // The second place sits under the first one's label, and its own label is wider than the screen.
  expect(arrange([door(300, 200, 200), door(330, 180, 700)], [], 620)).toEqual([2, DOT])
})
test('the sign of a country lies on it, and moves only a little to make room', () => {
  const country = (x: number, y: number): Spot => ({ x, y, w: 90, h: 20, side: 0, flat: true })
  expect(arrange([country(300, 200), country(600, 200)], [], 1000)).toEqual([0, 0])
  expect(arrange([country(300, 200), country(360, 216)], [], 1000)).toEqual([0, 2])
  // Right on top of each other: two flags, and the names when you zoom in.
  expect(arrange([country(300, 200), country(340, 204)], [], 1000)).toEqual([DOT, DOT])
})
test('labels go around panels', () => {
  const list: Box = [20, 200, 300, 700]
  expect(arrange([door(340, 400)], [list], 1000)).toEqual([1])
  expect(arrange([door(150, 400)], [list], 1000)).toEqual([DOT])
})
test('no name goes in front of what has to stay in sight', () => {
  const side = arrange([{ ...door(300, 200), side: 1 }], [], 1000, [[315, 120, 420, 240]])[0]
  expect([0, 2, 3, DOT]).toContain(side)
  expect(side).not.toBe(DOT)
})
test('crowds settle: nothing jumps about while the map stands still', () => {
  for (let seed = 1; seed <= 200; seed++) {
    let n = seed * 7919
    const dice = () => (n = (n * 16807) % 2147483647) / 2147483647
    let spots = Array.from({ length: 19 }, () => door(300 + dice() * 600, 60 + dice() * 450, 110 + dice() * 140))
    const pass = () => { const sides = arrange(spots, [[20, 200, 300, 540]], 1000); spots = spots.map((s, i) => ({ ...s, side: sides[i] })); return sides.join() }
    for (let i = 0; i < 6; i++) pass()
    expect(pass(), `crowd ${seed}`).toBe(pass())
  }
})
test('a name never lies on the ring of another place', () => {
  const [first] = arrange([door(300, 200), door(300, 180, 700)], [], 620)
  expect(first).not.toBe(0)
})
test('the sign to a neighbour takes the first of its spots that is free, and gives way to names', () => {
  const way = (...spots: Spot['spots'] & {}): Spot => ({ x: 0, y: 0, w: 100, side: 0, spots })
  expect(arrange([way([400, 300], [600, 300])], [], 1000)).toEqual([0])
  expect(arrange([door(400, 325), way([400, 300], null, [600, 300])], [], 1000)).toEqual([0, 2])
  expect(arrange([way([150, 300], [980, 300])], [[20, 200, 300, 700]], 1000)).toEqual([DOT])
})
