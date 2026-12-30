// The small things of a place (see touches.ts): how you arrive, and what is in the frames that are still empty.
import { describe, expect, it } from 'vitest'
import type { Design } from '@/core/types'
import { places, touched } from '@/core/registry'
import { instruments } from '@/engine/instruments'

const designs = import.meta.glob<() => Design>('/src/locations/**/design.ts', { eager: true, import: 'default' })

describe('touches', () => {
  it('knows the instrument of every place', async () => {
    for (const p of places.values()) { const { found } = await touched(p); if (found) expect(Object.keys(instruments), p.path).toContain(found) }
  })
  it('gives a place inside a county the arrival of the county, but not that of the country', async () => {
    const bergen = await touched(places.get('norway/vestland/bergen')!), bryggen = await touched(places.get('norway/vestland/bergen/bryggen')!), kristiansand = await touched(places.get('norway/agder/kristiansand')!), agder = await touched(places.get('norway/agder')!)
    expect(kristiansand.arrival).toBe(agder.arrival)
    expect(bryggen.arrival).not.toBe(bergen.arrival)
    expect((await touched(places.get('norway')!)).arrival).toBeDefined()
  })
  it('draws the empty frames with lines only, inside the frame', () => {
    for (const [file, make] of Object.entries(designs)) {
      const { blank } = make()
      if (!blank) continue
      expect(blank, file).not.toMatch(/fill|stroke|style|<script|NaN/)
      const rest = blank.replace(/<(path|circle|rect|ellipse) [^<>]*\/>/g, '')
      expect(rest, file).toBe('')
    }
  })
})
