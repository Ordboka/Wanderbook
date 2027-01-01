// The small things of a place (see touches.ts): how you arrive, and what is in the frames that are still empty.
import { describe, expect, it } from 'vitest'
import type { Design } from '@/core/types'
import { places, touched } from '@/core/registry'
import type { Foley } from '@/engine/foley'
import { instruments } from '@/engine/instruments'
import { loud, noises, type Noise } from '@/ui/noises'

const designs = import.meta.glob<() => Design>('/src/locations/**/design.ts', { eager: true, import: 'default' })

describe('touches', () => {
  it('inherits regional dusk independently of local builds and local sky overrides', async () => {
    const county = places.get('norway/vestland')!, city = places.get('norway/vestland/bergen')!
    const regional = await touched(county), local = await touched(city)
    expect(regional.dusk).toBeDefined()
    expect(local.dusk).not.toEqual(regional.dusk)
    const child = { ...city, parent: city, touches: undefined }
    expect((await touched(child)).dusk).toEqual(regional.dusk)
    const quiet = await touched({ ...child, touches: async () => ({ inherit: { dusk: false, found: false } }) })
    expect(quiet.dusk).toBeUndefined()
    expect(quiet.found).toBeUndefined()
    expect(quiet.arrival).toBe(local.arrival)
    expect((await touched(city)).dusk).toBe(local.dusk)
  })
  it('knows the instrument of every place', async () => {
    for (const p of places.values()) { const { found } = await touched(p); if (found) expect(Object.keys(instruments), p.path).toContain(found) }
  })
  it('gives a place inside a county the arrival of the county, but not that of the country', async () => {
    const bergen = await touched(places.get('norway/vestland/bergen')!), bryggen = await touched(places.get('norway/vestland/bergen/bryggen')!), kristiansand = await touched(places.get('norway/agder/kristiansand')!), agder = await touched(places.get('norway/agder')!)
    expect(kristiansand.arrival).toBe(agder.arrival)
    expect(bryggen.arrival).not.toBe(bergen.arrival)
    expect((await touched(places.get('norway')!)).arrival).toBeDefined()
  })
  it('has a sound for every arrival that stays inside the picture, and gives the browser little to do', () => {
    for (const [name, moments] of Object.entries(noises)) {
      let calls = 0
      const ears = new Proxy({}, { get: () => (...what: unknown[]) => { calls++; expect(JSON.stringify(what), name).not.toMatch(/null/) } }) as Foley // NaN and undefined become null
      for (const [k, play] of moments) { expect(k, name).toBeGreaterThanOrEqual(0); expect(k, name).toBeLessThan(1); play(ears, 2) }
      expect(calls, name).toBeGreaterThan(0)
      expect(calls, name).toBeLessThan(120)
      expect(loud[name as Noise] ?? 1, name).toBeLessThanOrEqual(3)
    }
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
