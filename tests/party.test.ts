// Plays the show for every complete place, so a finale.ts is covered the moment it exists.
import { describe, expect, it } from 'vitest'
import * as T from 'three'
import { places } from '@/core/registry'
import type { Sound } from '@/engine/sound'
import { World } from '@/engine/world'
import { TERM, topic } from '@/ui/story'

let notes = 0
const sound = new Proxy({}, { get: () => () => void notes++ }) as Sound
const heights = (w: World) => w.doors.map((d) => d.group.position.y)

describe.each([...places.values()].map((p) => [p.path, p] as const))('the show in %s', (_, place) => {
  it('plays, tidies up, and can be played again', async () => {
    const finale = await place.finale?.(), children = await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))
    const world = new World(place.info, await place.scene(), children, sound), party = world.celebrate(finale), before = heights(world)
    for (const round of [1, 2]) {
      party.start()
      expect(party.over).toBe(false)
      // The bigger the place, the bigger the show.
      const [least, most] = place.info.kind === 'country' ? [22, 40] : finale ? [14, 20] : [7, 14]
      expect(party.seconds).toBeGreaterThan(least)
      expect(party.seconds).toBeLessThan(most)
      notes = 0
      for (let t = 0; t < party.seconds + 0.5; t += 0.1) {
        world.update(0.05, 0.1)
        if (round === 2 && t > party.seconds / 3) break
        if (Math.round(t * 10) % 4 === 0) party.root.traverse(({ position: p, quaternion: q, scale: s, name, type }) => { if (!Number.isFinite(p.x + p.y + p.z + q.x + q.y + q.z + q.w + s.x + s.y + s.z)) throw new Error(`${name || type} is nowhere at ${t.toFixed(1)}s`) })
        expect(Number.isFinite(party.shot.near + party.shot.turn + party.shot.pitch)).toBe(true)
      }
      expect(notes).toBeGreaterThan(round === 1 ? 5 : 0)
      if (round === 2) party.stop() // skipped halfway
      expect(party.over).toBe(true)
      expect(party.root.visible).toBe(false)
      expect(heights(world)).toEqual(before)
      world.rest()
      expect(world.running).toHaveLength(0)
    }
    for (const m of (finale?.text ?? '').matchAll(TERM)) expect(topic(place, m[2]), m[2]).toBeDefined()
    if (finale?.text) expect(finale.text.replace(TERM, '$1').length).toBeLessThanOrEqual(270)
    expect(new T.Box3().setFromObject(world.root).isEmpty()).toBe(false)
    world.dispose()
  }, 30_000)
})
