import * as T from 'three'
import { describe, expect, test } from 'vitest'
import { lookup, places } from '@/core/registry'
import { clock, day, hours } from '@/core/voyage'
import { Journey } from '@/engine/journey'
import type { Sound } from '@/engine/sound'
import { parts } from '@/engine/view'
import { World } from '@/engine/world'

const sound = new Proxy({}, { get: () => () => {} }) as Sound

test('a clock and a calendar for the timetable', () => {
  expect([20.5, 9.75, 13 + 5 / 60, 24].map(clock)).toEqual(['20:30', '09:45', '13:05', '00:00'])
  expect([hours([1, 20.5]), hours([4, 0]), hours([7, 9])].map(day)).toEqual([1, 4, 7])
})

describe.each([...places.values()].filter((p) => p.voyage))('the voyage in $path', (place) => {
  const voyage = place.voyage!, { stops } = voyage
  test('calls at places that exist, in the order of the clock', () => {
    for (const s of stops) expect(lookup(`${place.path}/${s.place}`)?.landmark, s.port).toBeTruthy()
    const times = stops.flatMap((s) => [s.arrive, s.leave]).filter((t) => !!t).map(hours)
    expect(times).toEqual([...times].sort((a, b) => a - b))
    expect(Object.keys(place.info.secrets)).toContain(voyage.ship)
  })
  test('stays on the water, on the map, and clear of the towns', async () => {
    const world = new World(place.info, await place.scene(), await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() }))), sound)
    const journey = new Journey(world, voyage, await voyage.vessel(), await Promise.all(stops.map((s) => places.get(`${place.path}/${s.place}`)!.landmark!())))
    world.embark(journey)
    // Everything else that stands in the sea: headlands, rigs, islands. Not her own dots, and not the ship she stands in for. The Arctic Circle is painted on the water, and she may cross that.
    journey.root.visible = world.shows.get(voyage.ship)!.target.visible = false
    world.root.updateMatrixWorld(true)
    const { scenery } = parts(world), down = new T.Vector3(0, -1, 0), top = (x: number, z: number) => 20 - scenery.reach(new T.Ray(new T.Vector3(x, 20, z), down), 0, 40)
    const aground: string[] = [], calls: string[] = []
    journey.onArrive = () => calls.push(journey.here.port)
    let before = journey.time
    for (let i = 1; i < stops.length; i++) {
      journey.sail()
      for (let k = 0; journey.sailing && k < 2000; k++) {
        world.update(0.05)
        const { x, z } = journey.ship.position, a = journey.ship.rotation.y
        for (const [u, v] of [[0, 0], [0.24, 0], [-0.22, 0.05], [-0.22, -0.05], [0.12, 0.05], [0.12, -0.05]]) {
          const px = x + Math.cos(a) * u + Math.sin(a) * v, pz = z - Math.sin(a) * u + Math.cos(a) * v
          if (world.ground(px, pz) > 0.02 || top(px, pz) > 0.09 || !world.kit.land.inside(px, pz, 0.2)) aground.push(`${stops[i].port} ${(journey.way * 100).toFixed(0)}% at ${px.toFixed(2)}, ${pz.toFixed(2)}`)
          for (const s of journey.signs) if (Math.hypot(s.at.x - px, s.at.z - pz) < 0.24) aground.push(`${s.port} is in the way near ${stops[i].port}`)
        }
        expect(journey.time).toBeGreaterThanOrEqual(before)
        before = journey.time
      }
    }
    expect(calls).toEqual(stops.slice(1).map((s) => s.port))
    expect([...new Set(aground)]).toEqual([])
    world.embark()
    expect(world.root.children).not.toContain(journey.root)
    expect(world.doors.every((d) => d.group.visible)).toBe(true)
  }, 60_000)
})
