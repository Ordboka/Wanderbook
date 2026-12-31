import * as T from 'three'
import { describe, expect, test } from 'vitest'
import { journeys as all, passages, places, platform, town, type Place } from '@/core/registry'
import { arrives, clock, day, homeward, hours, leaves } from '@/core/voyage'
import { Journey } from '@/engine/journey'
import type { Sound } from '@/engine/sound'
import { parts } from '@/engine/view'
import { World } from '@/engine/world'

const sound = new Proxy({}, { get: () => () => {} }) as Sound

test('a clock and a calendar for the timetable', () => {
  expect([20.5, 9.75, 13 + 5 / 60, 24].map(clock)).toEqual(['20:30', '09:45', '13:05', '00:00'])
  expect([hours([1, 20.5]), hours([4, 0]), hours([7, 9])].map(day)).toEqual([1, 4, 7])
})

test('the way home is the way out, turned round', () => {
  const [coast] = places.get('norway')!.voyages, home = homeward(coast)
  expect([home.from, home.to, home.stops[0].port, home.stops.at(-1)!.port]).toEqual(['Kirkenes', 'Bergen', 'Kirkenes', 'Bergen'])
  expect(home.stops[1].via).toEqual(coast.stops.at(-1)!.via!.toReversed())
  expect(homeward(home)).toEqual({ ...coast, homeward: false, stops: coast.stops.map((s) => ({ ...s, arrive: s.arrive, leave: s.leave, via: s.via, back: { arrive: s.back.arrive, leave: s.back.leave } })) })
})
test('starts where we are', () => {
  const from = (path: string, id: string) => passages(places.get(path)!, id).map(({ voyage, stop }) => `${voyage.stops[stop].port} to ${voyage.to}`)
  expect(from('norway/vestland/bergen', 'coast')).toEqual(['Bergen to Kirkenes'])
  expect(from('norway/finnmark/kirkenes', 'coast')).toEqual(['Kirkenes to Bergen'])
  expect(from('norway/vestland/voss', 'bergen')).toEqual(['Voss to Bergen', 'Voss to Oslo'])
  expect(from('norway/nordland/bodo', 'nordland')).toEqual(['Bodø to Trondheim'])
  expect(from('norway/oslo/bjorvika', 'bergen')).toEqual(['Oslo to Bergen'])
  expect(from('sweden', 'coast')).toEqual([])
  expect(from('norway/oslo', 'stockholm')).toEqual(['Oslo to Stockholm'])
  expect(from('sweden/skane', 'gothenburg')).toEqual(['Malmö to Oslo'])
})
test('a station offers everything that leaves from there', () => {
  const from = (path: string, id: string) => platform(passages(places.get(path)!, id)).map(({ voyage }) => voyage.to)
  expect(from('norway/oslo', 'dovre')).toEqual(['Trondheim', 'Bergen', 'Trondheim', 'Stavanger', 'Malmö', 'Stockholm'])
  expect(from('norway/vestland/bergen', 'coast')).toEqual(['Kirkenes', 'Stavanger'])
})

// Whoever gets off goes on by tapping the ship or train again, so every stop has it, or its station.
// One that goes somewhere else from the same platform will do: it offers everything that leaves from there.
const calls = [...new Map(all().flatMap(({ at, voyage }) => voyage.stops.map((s): [string, { place: Place; port: string; ids: string[] }] => {
  const place = town(at, s)!, { port } = s, ids = all().filter(({ at, voyage: v }) => v.kind === voyage.kind && v.stops.some((q) => q.port === port && town(at, q) === place)).map(({ voyage: v }) => v.id)
  return [`${place?.path}: ${port}, by ${voyage.kind}`, { place, port, ids }]
})))].map(([name, call]) => ({ name, ...call }))
test.each(calls)('can be boarded again: $name', async ({ place, ids }) => {
  const found: string[] = []
  const world = new World(place.info, await place.scene(), await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() }))), sound)
  world.root.traverse((o) => { if (o.userData.voyage) found.push(...o.userData.voyage.split(' ')) })
  expect(found.filter((id) => ids.includes(id)).length).toBeGreaterThan(0)
}, 60_000)

const journeys = [...places.values()].flatMap((place) => place.voyages.flatMap((v) => [v, homeward(v)]).map((voyage) => ({ place, voyage, name: `${voyage.name} to ${voyage.to}` })))
describe.each(journeys)('$name', ({ place, voyage }) => {
  const { stops } = voyage, train = voyage.kind === 'train'
  test('calls at places that exist, in the order of the clock', () => {
    for (const s of stops) expect(s.mark ?? town(place, s)?.landmark, s.port).toBeTruthy()
    const times = stops.flatMap((s) => [arrives(s), leaves(s)])
    expect(times).toEqual([...times].sort((a, b) => a - b))
  })
  test('stays on the water or the rails, on the map, and clear of the towns', async () => {
    const world = new World(place.info, await place.scene(), await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() }))), sound)
    const journey = new Journey(world, voyage, await voyage.vessel(), await Promise.all(stops.map((s) => (s.mark ?? town(place, s)!.landmark!)())))
    world.embark(journey)
    // Everything else that stands in the sea: headlands, rigs, islands. Not her own dots, and not the ship she stands in for. The Arctic Circle is painted on the water, and she may cross that.
    journey.root.visible = false
    journey.hide(true)
    world.root.updateMatrixWorld(true)
    const { scenery } = parts(world), down = new T.Vector3(0, -1, 0), top = (x: number, z: number) => 20 - scenery.reach(new T.Ray(new T.Vector3(x, 20, z), down), 0, 40)
    const aground: string[] = [], calls: string[] = []
    journey.onArrive = () => calls.push(journey.here.port)
    let before = journey.time
    for (let i = 1; i < stops.length; i++) {
      journey.sail()
      for (let k = 0; journey.sailing && k < 2000; k++) {
        world.update(0.05)
        if (train) {
          // The land is cut for the rails, so nothing may reach above the floor of a carriage: neither ground nor scenery.
          for (const car of journey.cars) {
            const { x, y, z } = car.position
            if (world.ground(x, z) > y + 0.02 || top(x, z) > y + 0.06 || !world.kit.land.inside(x, z, 0.2)) aground.push(`${stops[i].port} ${(journey.way * 100).toFixed(0)}% at ${x.toFixed(2)}, ${z.toFixed(2)}: ground ${world.ground(x, z).toFixed(2)}, top ${top(x, z).toFixed(2)}, rail ${y.toFixed(2)}`)
            for (const s of journey.signs) if (Math.hypot(s.at.x - x, s.at.z - z) < 0.24) aground.push(`${s.port} is in the way near ${stops[i].port}`)
          }
        } else {
          const { x, z } = journey.ship.position, a = journey.ship.rotation.y
        for (const [u, v] of [[0, 0], [0.24, 0], [-0.22, 0.05], [-0.22, -0.05], [0.12, 0.05], [0.12, -0.05]]) {
          const px = x + Math.cos(a) * u + Math.sin(a) * v, pz = z - Math.sin(a) * u + Math.cos(a) * v
          if (world.ground(px, pz) > 0.02 || top(px, pz) > 0.09 || !world.kit.land.inside(px, pz, 0.2)) aground.push(`${stops[i].port} ${(journey.way * 100).toFixed(0)}% at ${px.toFixed(2)}, ${pz.toFixed(2)}`)
          for (const s of journey.signs) if (Math.hypot(s.at.x - px, s.at.z - pz) < 0.24) aground.push(`${s.port} is in the way near ${stops[i].port}`)
        }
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
