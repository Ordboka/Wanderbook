import { expect, it } from 'vitest'
import { places, read } from '@/core/registry'
import { charted, frame } from '@/ui/whereabouts'

it('has a map for every topic that says where it is', async () => {
  await Promise.all([...places.values()].map(read))
  const lost: string[] = []
  for (const p of places.values()) for (const [id, t] of Object.entries(p.info.topics ?? {})) {
    if (t.coords && !charted(t.coords)) lost.push(`${p.path}: ${id}`)
    if (!t.coords && (t.across || t.area)) lost.push(`${p.path}: ${id} has no coords`)
  }
  expect(lost).toEqual([])
}, 60_000)

it('keeps both the thing and the reader on the map, near and far', () => {
  for (const here of [undefined, [63.13, 18.7], [55.6, 13], [67.86, 20.22]] as ([number, number] | undefined)[]) for (const coords of [[63.084, 18.35], [57.5, 18.5], [55.9, 12.7]] as [number, number][]) {
    const { k, put } = frame({ name: '', coords }, here, 300, 168)
    expect(k).toBeGreaterThan(0)
    for (const spot of here ? [coords, here] : [coords]) { const [x, y] = put(...spot); expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(300); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(168) }
  }
})
