import { expect, test } from 'vitest'
import { DOT, arrange, type Box, type Spot } from '@/engine/labels'

const door = (x: number, y: number, w = 150): Spot => ({ x, y, w, side: 0 })

test('labels with room sit above their doors', () => {
  expect(arrange([door(200, 200), door(600, 200)], [], 1000)).toEqual([0, 0])
})
test('a label makes way for the dot of a place that has no room for its own', () => {
  // The second place sits under the first one's label, and its own label is wider than the screen.
  expect(arrange([door(300, 200, 200), door(330, 180, 700)], [], 620)).toEqual([1, DOT])
})
test('labels go around panels', () => {
  const list: Box = [20, 200, 300, 700]
  expect(arrange([door(340, 400)], [list], 1000)).toEqual([1])
  expect(arrange([door(150, 400)], [list], 1000)).toEqual([DOT])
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
