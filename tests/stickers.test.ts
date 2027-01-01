import { beforeEach, expect, it, vi } from 'vitest'
import { collected } from '@/core/progress'
import { overview, places } from '@/core/registry'
import { draw, stickers } from '@/ui/stickers'
import { away, CLEAR, fits, spots } from '@/ui/trunk'

it('has a sticker for every place, and none for a place that is gone', () => {
  expect(Object.keys(stickers).sort()).toEqual([...places.values()].filter((p) => !overview(p)).map((p) => p.path).sort())
})
it('draws them without mistakes', () => {
  for (const p of places.values()) {
    const svg = draw(p)
    expect(svg, p.path).not.toMatch(/NaN|undefined|\[object/)
    expect(svg.split('<g').length, p.path).toBe(svg.split('</g>').length)
  }
})

const kept = new Map<string, string>()
beforeEach(() => { kept.clear(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }) })
const at = (path: string, day: number) => ({ path, day })
it('puts the newest sticker on top', () => {
  expect(collected.sort([at('norway/oslo', 5), at('norway/oslo/sagene', 5), at('norway/svalbard', 3)])).toEqual(['norway/svalbard', 'norway/oslo/sagene', 'norway/oslo'])
  // On the same day, what was there already stays underneath.
  expect(collected.sort([at('norway/agder/arendal', 5), at('norway/oslo', 5), at('norway/svalbard', 3)])).toEqual(['norway/svalbard', 'norway/oslo', 'norway/agder/arendal'])
  expect(collected.sort([])).toEqual([])
})

it('lays the stickers over the edges of what is on the cover, but never over the words', () => {
  const plate = { x: 120, y: 60, w: 310, h: 100 }, words = { x: 154, y: 73, w: 242, h: 76 }
  const globe = { x: 105, y: 260, w: 340, h: 340, round: true }, middle = { x: 150, y: 305, w: 250, h: 250, round: true }
  const all = spots(50, 550, 720, [plate, globe], [words, middle], 5)
  for (const s of all) for (const b of [words, middle]) expect(away(b, s.x, s.y)).toBeGreaterThanOrEqual(s.size * CLEAR)
  expect(all.slice(0, 8).filter((s) => [plate, globe].some((b) => away(b, s.x, s.y) < s.size / 2)).length).toBeGreaterThan(4)
  // What is there already does not move when a new one comes.
  expect(spots(9, 550, 720, [plate, globe], [words, middle], 5)).toEqual(all.slice(0, 9))
})

it('leaves a sticker where somebody has put it, and nothing else moves', () => {
  const words = { x: 154, y: 73, w: 242, h: 76 }, all = spots(12, 550, 720, [], [words], 5)
  const some = spots(12, 550, 720, [], [words], 5, new Map([[3, [0.5, 0.9, 4, 10]]]))
  expect(some[3]).toMatchObject({ x: 275, y: 648, turn: 4 })
  expect(some.slice(0, 10).filter((_, i) => i !== 3)).toEqual(all.slice(0, 10).filter((_, i) => i !== 3))
  // On a cover of another shape it goes to the nearest place that is free of words.
  const moved = spots(1, 550, 720, [], [words], 5, new Map([[0, [0.5, 0.15, 0, 1]]]))[0]
  expect(fits(moved.x, moved.y, moved.size, 550, 720, [words])).toBe(true)
})
it('fills the trunk right down to the edge', () => {
  const globe = { x: 105, y: 260, w: 340, h: 340, round: true }, all = spots(24, 550, 720, [globe], [globe], 5)
  expect(all.some((s) => s.y > 600 && Math.abs(s.x - 275) < 90)).toBe(true)
})
