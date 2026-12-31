import { expect, test } from 'vitest'
import { walkAt, wholeTurns, type Show } from '@/engine/world'

const walk: Show['walk'] = [[0, 0, 30], [5, 0, 30], [8, 180, 20, 0.5]]

test('the camera waits, walks around, and stays on the other side', () => {
  expect(walkAt(walk!, 0)).toEqual({ turn: 0, pitch: 30, near: 1 })
  expect(walkAt(walk!, 4)).toEqual({ turn: 0, pitch: 30, near: 1 })
  expect(walkAt(walk!, 6.5)).toEqual({ turn: 90, pitch: 25, near: 0.75 })
  expect(walkAt(walk!, 20)).toEqual({ turn: 180, pitch: 20, near: 0.5 })
})
test('with reduced motion it cuts from stop to stop', () => {
  expect(walkAt(walk!, 7.9, true)).toEqual({ turn: 0, pitch: 30, near: 1 })
  expect(walkAt(walk!, 8, true)).toEqual({ turn: 180, pitch: 20, near: 0.5 })
})
test('going home, the camera does not unwind a full circle', () => {
  expect([0, 185, -222, 295, -340, 360, 365, 700].map((turn) => turn - wholeTurns(turn))).toEqual([0, 185, -222, -65, 20, 0, 5, -20])
})
