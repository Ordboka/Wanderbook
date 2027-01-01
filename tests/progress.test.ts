import { afterEach, describe, expect, it, vi } from 'vitest'
import { Progress, decode, parties, sign, encode, secretKey, type Found, type ProgressStore } from '@/core/progress'
import { address, countries, family, lookup, moved, places, trail, world, type Place } from '@/core/registry'
import { complete } from '@/ui/hud'

const jar = (found: Found) => [...encode(found)].map(([k, v]) => `${k}=${v}`).join('; ')

describe('the way down from the world', () => {
  it('goes through Europe, but stamps, cookies and addresses start at the country', () => {
    const oslo = places.get('norway/oslo')!
    expect(trail(oslo).map((p) => p.path)).toEqual(['world', 'europe', 'norway', 'norway/oslo'])
    expect(address(oslo).map((p) => p.path)).toEqual(['norway', 'norway/oslo'])
    expect(countries.every((c) => c.info.kind === 'country' && c.parent)).toBe(true)
    expect([...places.values()].filter((p) => !p.parent)).toEqual([world])
  })
})

describe('progress cookies', () => {
  it('survive a round trip, next to other cookies', () => {
    const found: Found = new Map([['norway#troll', 20000], ['norway/oslo#tiger', 20001], ['norway/oslo/sagene#saw', 20001], ['sweden/malmo#bridge', 5]])
    expect(decode(`theme=dark; ${jar(found)}; other=1`)).toEqual(found)
  })
  it('shrug off damaged values', () => {
    expect(decode('')).toEqual(new Map())
    expect(decode('wb_norway=; wb_x=~~..--; wb_y').size).toBe(0)
  })
  it.each(countries.map((c) => [c.path, c] as const))('%s fits in its cookies with everything found', (_, country) => {
    const all: Found = new Map(family(country).flatMap((p) => [...Object.keys(p.info.secrets), ...Object.keys(p.info.sights ?? {})].map((id) => [secretKey(p.path, id), 20800])))
    const cookies = encode(all)
    expect(cookies.size, 'browsers allow about 16 KB of cookies in all').toBeLessThanOrEqual(4)
    for (const [name, value] of cookies) {
      expect(name.length + value.length).toBeLessThan(3900)
      expect(value).toMatch(/^[\w.~/-]+$/)
    }
    expect(decode(jar(all))).toEqual(all)
  })
  it('spill into a second cookie when one is full', () => {
    const lots: Found = new Map(Array.from({ length: 900 }, (_, i) => [`norway/place${i % 60}#secret${i}`, 20800]))
    expect(encode(lots).size).toBeGreaterThan(1)
    expect(Math.max(...[...encode(lots).values()].map((v) => v.length))).toBeLessThan(3900)
    expect(decode(jar(lots))).toEqual(lots)
  })
  it('completes a place only when everything inside it is complete', () => {
    const p = new Progress({ load: async () => new Map(), save: async () => {} })
    const finish = (place: Place) => { for (const id of [...Object.keys(place.info.secrets), ...Object.keys(place.info.sights ?? {})]) p.add(place.path, id) }
    const oslo = places.get('norway/oslo')!, [last, ...rest] = oslo.children
    finish(oslo)
    expect(complete(p, oslo)).toBe(false)
    rest.forEach(finish)
    expect(complete(p, rest[0])).toBe(true)
    expect(complete(p, oslo)).toBe(false)
    finish(last)
    expect(complete(p, oslo)).toBe(true)
    expect(complete(p, countries[0])).toBe(false)
  })
  it('counts a secret once', () => {
    let saves = 0
    const store: ProgressStore = { load: async () => new Map(), save: async () => void saves++ }
    const p = new Progress(store)
    expect(p.add('norway', 'troll')).toBe(true)
    expect(p.add('norway', 'troll')).toBe(false)
    expect(saves).toBe(1)
  })
  it('takes finds along when they move to another place', async () => {
    let saved: Found = new Map()
    const p = new Progress({ load: async () => new Map([['norway/old#fish', 7], ['norway/old#boat', 8]]), save: async (f) => void (saved = new Map(f)) }, new Map([['norway/old#fish', 'norway/new']]))
    await p.load()
    expect(p.has('norway/new', 'fish')).toBe(true)
    expect(p.has('norway/old', 'fish')).toBe(false)
    expect([...saved]).toEqual([['norway/new#fish', 7], ['norway/old#boat', 8]])
  })
  it('knows where everything that moved is now', () => { for (const [key, path] of moved) {
    const id = key.slice(key.indexOf('#') + 1), { secrets, sights } = places.get(path)!.info
    // The old place may still be there, when only some of its finds have moved to a town of their own. The find itself may not.
    const old = places.get(key.slice(0, key.indexOf('#')))?.info
    expect(id in (old?.secrets ?? {}) || id in (old?.sights ?? {}), `${key} is still in the old place`).toBe(false)
    expect(id in secrets || id in (sights ?? {}), `${key} in ${path}`).toBe(true)
  } })
  it('takes a whole folder along, with the places in it', () => {
    expect(moved.get('norway/bergen/bryggen#' + Object.keys(places.get('norway/vestland/bergen/bryggen')!.info.secrets)[0])).toBe('norway/vestland/bergen/bryggen')
    expect(lookup('norway/bergen/bryggen')?.path).toBe('norway/vestland/bergen/bryggen')
    expect(lookup('norway/rjukan')?.path).toBe('norway/telemark/rjukan')
    expect(lookup('norway/bergen/atlantis')).toBeUndefined()
  })
  it('finds a place that has moved deeper into the tree', () => {
    expect(lookup('norway/alesund')?.path).toBe('norway/more-romsdal/alesund')
    expect(lookup('norway/oslo')?.path).toBe('norway/oslo')
    expect(lookup('norway/atlantis')).toBeUndefined()
  })
})

describe('starting again', () => {
  const memory = (full = false) => { const kept = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { if (full) throw new Error('full'); kept.set(k, v) }, removeItem: (k: string) => void kept.delete(k) }) }
  afterEach(() => vi.unstubAllGlobals())
  it('can be taken back, and keeps what was found since', async () => {
    memory()
    const p = new Progress({ load: async () => new Map([['norway#troll', 7]]), save: async () => {} })
    await p.load()
    expect(p.lost()).toBeNull()
    expect(p.clear()).toBe(true)
    expect(p.empty).toBe(true)
    p.add('norway', 'fish')
    expect(p.lost()!.n).toBe(1)
    p.restore()
    expect([...p.all().keys()].sort()).toEqual(['norway#fish', 'norway#troll'])
    expect(p.all().get('norway#troll')).toBe(7)
    expect(p.lost()).toBeNull()
  })
  it('does nothing when no copy can be kept, unless that is what somebody wants', () => {
    memory(true)
    const p = new Progress({ load: async () => new Map(), save: async () => {} })
    p.add('norway', 'troll')
    expect(p.clear()).toBe(false)
    expect(p.empty).toBe(false)
    expect(p.clear(true)).toBe(true)
    expect(p.empty).toBe(true)
  })
})

describe('shows that have been seen', () => {
  afterEach(() => vi.unstubAllGlobals())
  /** Cookies are shared by all the ports of a computer, and localStorage is not. */
  const browser = () => { const jar = new Map<string, string>(); vi.stubGlobal('document', { get cookie() { return [...jar].map(([k, v]) => `${k}=${v}`).join('; ') }, set cookie(c: string) { const [k, v] = c.split(';')[0].split('='); jar.set(k, v) } }); return jar }
  const fresh = () => { const kept = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) }) }
  const all = [...places.keys()], load = (known = all) => parties.load([], (p) => p, known)
  it('are remembered where only the cookies are', () => {
    browser(); fresh(); load()
    parties.mark('norway/oslo', true); parties.mark('norway/vestland', true); parties.mark('norway/oslo', false)
    fresh(); load()
    expect(parties.all()).toEqual(['norway/vestland'])
  })
  it('survive a version that does not have the place yet', () => {
    browser(); fresh(); load()
    parties.mark('norway/oslo', true); parties.mark('norway/vestland', true)
    load(all.filter((p) => p !== 'norway/oslo')); parties.mark('norway/troms', true)
    load()
    expect(parties.all().sort()).toEqual(['norway/oslo', 'norway/troms', 'norway/vestland'])
  })
  it('stay small, and every place has a sign of its own', () => {
    expect(new Set(all.map(sign)).size).toBe(all.length)
    expect(all.length * 4).toBeLessThan(3900)
  })
})
