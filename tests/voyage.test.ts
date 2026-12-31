import * as T from 'three'
import { describe, expect, test } from 'vitest'
import { calls as meets, grand as whole, journeys as all, passages, places, platform, region, town, type Place } from '@/core/registry'
import { arrives, clock, day, homeward, hours, leaves, over } from '@/core/voyage'
import { Journey, type Onward } from '@/engine/journey'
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
  expect(homeward(home)).toEqual({ ...coast, homeward: false, stops: coast.stops.map((s) => ({ ...s, arrive: s.arrive, leave: s.leave, via: s.via, over: s.over, back: { arrive: s.back.arrive, leave: s.back.leave } })) })
})
test('starts where we are', () => {
  const from = (path: string, id: string) => passages(places.get(path)!, id).map(({ voyage, stop }) => `${voyage.stops[stop].port} to ${voyage.to}`)
  expect(from('norway/vestland/bergen', 'coast')).toEqual(['Bergen to Kirkenes'])
  expect(from('norway/finnmark/kirkenes', 'coast')).toEqual(['Kirkenes to Bergen'])
  expect(from('norway/vestland/voss', 'bergen')).toEqual(['Voss to Bergen', 'Voss to Oslo'])
  expect(from('norway/nordland/bodo', 'nordland')).toEqual(['Bodø to Trondheim'])
  expect(from('norway/oslo/bjorvika', 'bergen')).toEqual(['Oslo to Bergen'])
  expect(from('sweden', 'coast')).toEqual([])
  expect(from('norway/oslo/sagene', 'tram-oslo')).toEqual(['Torshov to Majorstuen'])
  expect(from('norway/oslo/sentrum', 'tram-oslo')).toEqual(['Kontraskjæret to Sagene', 'Kontraskjæret to Majorstuen'])
  expect(from('norway/oslo', 'stockholm')).toEqual(['Oslo to Stockholm'])
  expect(from('sweden/skane', 'gothenburg')).toEqual(['Malmö to Oslo'])
  expect(from('sweden/norrbotten/abisko', 'night')).toEqual(['Abisko to Narvik', 'Abisko to Stockholm'])
})
test('a tram belongs to its country and never leaves the map of its town', () => {
  const trams = all().filter(({ voyage }) => voyage.kind === 'tram')
  expect(trams.length).toBeGreaterThan(2)
  for (const { at, voyage } of trams) { expect(region({ at, voyage }).info.kind, voyage.id).toBe('country'); voyage.stops.slice(1).forEach((_, i) => expect(over(voyage, i, at.path)).toEqual([[at.path, 1]])) }
})
test('a metro is of one town as well, but may go on from one map of it to the next', () => {
  const metros = all().filter(({ voyage }) => voyage.kind === 'metro')
  expect(metros.length).toBeGreaterThan(1)
  for (const { at, voyage } of metros) { expect(region({ at, voyage }).info.kind, voyage.id).toBe('country'); voyage.stops.slice(1).forEach((_, i) => { for (const [map] of over(voyage, i, at.path)) expect(map.startsWith(at.path), map).toBe(true) }) }
})
test('a station offers everything that leaves from there', () => {
  const from = (path: string, id: string) => platform(passages(places.get(path)!, id)).map(({ voyage }) => voyage.to)
  expect(from('norway/oslo', 'dovre')).toEqual(['Trondheim', 'Bergen', 'Trondheim', 'Stavanger', 'Malmö', 'Stockholm'])
  expect(from('norway/vestland/bergen', 'coast')).toEqual(['Kirkenes', 'Stavanger'])
  // Two towns may have a stop of the same name.
  const line = (id: string) => all().find(({ voyage }) => voyage.id === id)!.voyage, hall = line('metro-stockholm').stops[2]
  expect(meets(line('metro-stockholm'), hall)).toBe(2)
  expect(meets({ ...line('tram-stockholm'), stops: [{ ...hall, at: [58.5925, 16.1861] }] }, hall)).toBe(-1)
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

const built = new Map<string, Promise<World>>()
/** Every map is built once, because many journeys cross the same ones. */
const raise = (place: Place) => { if (!built.has(place.path)) built.set(place.path, (async () => new World(place.info, await place.scene(), await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() }))), sound))()); return built.get(place.path)! }

const journeys = [...places.values()].flatMap((place) => place.voyages.flatMap((v) => [v, homeward(v)]).map((voyage) => ({ place, voyage, name: `${voyage.name} to ${voyage.to}` })))
test('people come to meet whoever sailed all the way from Bergen, and nobody else', async () => {
  const { voyage } = journeys.find((j) => j.voyage.id === 'coast' && !j.voyage.homeward)!, vessel = await voyage.vessel(), last = voyage.stops.length - 1, path = 'norway/finnmark/kirkenes'
  const world = await raise(places.get(path)!), crowd = () => world.root.getObjectsByProperty('type', 'Mesh').length, before = crowd()
  const ride = (from: number, sailing: boolean) => { const j = new Journey(world, voyage, vessel, [], path); j.from = from; j.take({ map: path, stop: sailing ? last - 1 : last, part: sailing ? over(voyage, last - 1, 'norway').length - 1 : 0, sailing }, j); world.embark(j); return j }
  expect(ride(3, false).met).toBe(false)
  world.embark()
  expect(crowd()).toBe(before)
  const ship = ride(0, true)
  for (let i = 0; i < 900 && ship.sailing; i++) world.update(0.05)
  expect(ship.stop).toBe(last)
  expect(ship.met).toBe(true)
  world.embark()
  expect(crowd()).toBeGreaterThan(before)
})

describe.each(journeys)('$name', ({ place, voyage }) => {
  const { stops } = voyage, train = voyage.kind !== 'ship'
  test('calls at places that exist, in the order of the clock', () => {
    for (const s of stops) expect(s.mark ?? town(place, s)?.landmark, s.port).toBeTruthy()
    const times = stops.flatMap((s) => [arrives(s), leaves(s)])
    expect(times).toEqual([...times].sort((a, b) => a - b))
  })
  test('goes on from the map where it came in', () => {
    stops.slice(1).forEach((s, i) => {
      const way = over(voyage, i, place.path), next = i + 2 < stops.length && over(voyage, i + 1, place.path)
      for (const [map] of way) expect(places.has(map), map).toBe(true)
      expect(way.map(([, until]) => until), s.port).toEqual([...new Set(way.map(([, until]) => until))].sort((a, b) => a - b))
      expect(way.at(-1)![1]).toBe(1)
      if (next) expect(next[0][0], s.port).toBe(way.at(-1)![0])
    })
  })
  const maps = [...new Set(stops.slice(1).flatMap((_, i) => over(voyage, i, place.path).map(([map]) => map)))]
  test.each(maps)('stays on the water or the rails, on the map, and clear of the towns: %s', async (path) => {
    const grand = whole(places.get(path)!, place), world = await raise(places.get(path)!)
    const journey = new Journey(world, voyage, await voyage.vessel(), grand ? await Promise.all(stops.map((s) => (s.mark ?? town(place, s)!.landmark!)())) : [], grand ? '' : path)
    world.embark(journey)
    // Everything else that stands in the sea: headlands, rigs, islands. Not her own dots, and not the ship she stands in for. The Arctic Circle is painted on the water, and she may cross that.
    journey.root.visible = false
    journey.hide(true)
    world.root.updateMatrixWorld(true)
    const { scenery } = parts(world), down = new T.Vector3(0, -1, 0), { size } = journey, mouths = world.charts.get(voyage.id)?.lane.dark ?? [], sky = !train && size > 3 ? 0.3 * size : 20, top = (x: number, z: number) => sky - scenery.reach(new T.Ray(new T.Vector3(x, sky, z), down), 0, 40) // in a town she goes under the bridges
    const aground: string[] = []
    let calls = 0, gone: Onward | undefined
    journey.onArrive = () => calls++
    journey.onLeave = (to) => (gone = to)
    let before = 0
    for (let i = 0; i < stops.length - 1; i++) over(voyage, i, place.path).forEach(([map], part, way) => {
      if (map !== path) return
      const calling = world.charts.get(voyage.id)?.lane.nodes
      if (calling && !part) expect(calling).toContain(stops[i].port)
      if (calling && part === way.length - 1) expect(calling).toContain(stops[i + 1].port)
      gone = undefined
      const was = calls
      journey.take({ map, stop: i, part, sailing: true }, journey)
      expect(journey.time).toBeGreaterThanOrEqual(before)
      for (let k = 0; journey.sailing && !gone && k < 2000; k++) {
        world.update(0.05)
        const where = `${stops[i].port} ${(journey.way * 100).toFixed(0)}% at`, off = (x: number, z: number) => !world.kit.land.inside(x, z, 0.2)
        if (train) {
          // The land is cut for the rails, so nothing may reach above the floor of a carriage: neither ground nor scenery.
          // On the map of a county it runs on the rails that were there, over crossings, under bridges and into tunnels.
          for (const car of journey.cars) {
            const { x, y, z } = car.position, over = grand ? top(x, z) : y + 0.18 * size - scenery.reach(new T.Ray(new T.Vector3(x, y + 0.18 * size, z), down), 0, 40)
            if (off(x, z) ? grand : grand ? world.ground(x, z) > y + 0.02 || over > y + 0.06 : car.visible && !mouths.some((m) => Math.hypot(m.x - x, m.z - z) < 0.5 * size) && over > y + 0.06 * size + 0.05) aground.push(`${where} ${x.toFixed(2)}, ${z.toFixed(2)}: ground ${world.ground(x, z).toFixed(2)}, top ${over.toFixed(2)}, rail ${y.toFixed(2)}`)
            if (grand) for (const s of journey.signs) if (Math.hypot(s.at.x - x, s.at.z - z) < 0.24) aground.push(`${s.port} is in the way near ${stops[i].port}`)
          }
        } else {
          const { x, z } = journey.ship.position, a = journey.ship.rotation.y
          for (const [p, q] of [[0, 0], [0.24, 0], [-0.22, 0.05], [-0.22, -0.05], [0.12, 0.05], [0.12, -0.05]]) {
            const u = p * size, v = q * size, px = x + Math.cos(a) * u + Math.sin(a) * v, pz = z - Math.sin(a) * u + Math.cos(a) * v
            // Her bow swings over the quay when she turns, but she herself stays afloat. She comes and goes over the rim of a county, but not on the map of the whole country.
            if (off(px, pz) ? grand : (grand && world.ground(px, pz) > 0.02) || top(px, pz) > (journey.berthing && p ? 0.32 : 0.09 * Math.min(2, Math.max(1, size)))) aground.push(`${where} ${px.toFixed(2)}, ${pz.toFixed(2)}: ${top(px, pz).toFixed(2)}`)
            if (grand) for (const s of journey.signs) if (Math.hypot(s.at.x - px, s.at.z - pz) < 0.24) aground.push(`${s.port} is in the way near ${stops[i].port}`)
          }
        }
        expect(journey.time).toBeGreaterThanOrEqual(before)
        before = journey.time
      }
      if (part === way.length - 1) expect(calls).toBe(was + 1)
      else expect(gone).toEqual({ map: way[part + 1][0], stop: i, part: part + 1, sailing: true })
    })
    expect([...new Set(aground)]).toEqual([])
    world.embark()
    expect(world.root.children).not.toContain(journey.root)
    expect(world.doors.every((d) => d.group.visible)).toBe(true)
  }, 60_000)
})
