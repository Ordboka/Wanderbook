import { beforeEach, describe, expect, it, vi } from 'vitest'
import { joined, KEEP, today } from '@/core/progress'
import { blank, merge, read, Sync, type Doc, type Remote } from '@/core/sync'

const doc = (part: Partial<Doc> = {}): Doc => ({ ...blank(), ...part })
const box = () => { const kept = new Map<string, string>(); return { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) } }

/** The account, as the database keeps it. */
function account() {
  let row: { data: Doc; version: number } | null = null
  const remote: Remote = {
    read: async () => structuredClone(row),
    write: async (data, version) => { if ((row?.version ?? 0) !== version) return false; row = structuredClone({ data, version: version + 1 }); return true },
  }
  return { remote, get data() { return row!.data }, get version() { return row?.version ?? 0 } }
}
/** A browser with its own memory. */
function device() {
  const storage = box()
  const start = () => { vi.stubGlobal('localStorage', storage); return new Sync({ read: () => structuredClone(d.has), write: (x) => { const { round: _, ...rest } = structuredClone(x); d.has = rest } }) }
  const d = {
    has: doc() as Omit<Doc, 'round'>,
    sync: null as unknown as Sync,
    find: (key: string, day = 1) => void (d.has.found[key] = day),
    again: () => { d.sync.again(); d.has = { ...doc(), before: joined(d.has.before, { found: d.has.found, parties: d.has.parties, stickers: d.has.stickers, day: today() }) } },
    reload: () => { d.sync = start() },
    save: (remote: Remote, user = 'me') => { vi.stubGlobal('localStorage', storage); return d.sync.run(user, remote) },
  }
  d.reload()
  return d
}
const old = (d: { before?: { found: Record<string, number> } }) => Object.keys(d.before?.found ?? {}).sort()
const names = (d: { found: Record<string, number> }) => Object.keys(d.found).sort()

describe('two devices and one account', () => {
  let phone: ReturnType<typeof device>, computer: ReturnType<typeof device>, home: ReturnType<typeof account>
  beforeEach(() => { phone = device(); computer = device(); home = account() })
  const all = async () => { await phone.save(home.remote); await computer.save(home.remote); await phone.save(home.remote) }

  it('end up with everything, and with the earliest day', async () => {
    phone.find('norway#troll', 5); phone.find('norway#fish', 9)
    computer.find('norway#troll', 3); computer.find('norway/oslo#tiger', 4)
    await all()
    expect(phone.has.found).toEqual({ 'norway#troll': 3, 'norway#fish': 9, 'norway/oslo#tiger': 4 })
    expect(computer.has).toEqual(phone.has)
  })
  it('write nothing when nothing is new', async () => {
    phone.find('norway#troll')
    await all()
    const { version } = home
    await all()
    expect(home.version).toBe(version)
  })
  it('get finds back when the browser has thrown its cookies away', async () => {
    phone.find('norway#troll')
    await all()
    phone.has.found = {}
    phone.reload()
    await all()
    expect(names(phone.has)).toEqual(['norway#troll'])
    expect(names(home.data)).toEqual(['norway#troll'])
  })
  it('start again together, but keep what was found since', async () => {
    phone.find('norway#troll')
    await all()
    computer.find('norway#fish')
    phone.again()
    phone.reload() // also when the page was closed in between
    phone.find('norway#boat')
    await all()
    for (const d of [phone.has, computer.has, home.data]) expect(names(d)).toEqual(['norway#boat', 'norway#fish'])
  })
  it('start again with everything in the account, also what this one had not heard of', async () => {
    phone.find('norway#troll')
    await all()
    computer.find('norway#fish')
    await computer.save(home.remote)
    phone.again()
    await all()
    for (const d of [phone.has, computer.has, home.data]) expect(names(d)).toEqual([])
  })
  it('take away a bookmark everywhere', async () => {
    phone.has.bookmarks = ['norway', 'norway/oslo']
    await all()
    computer.has.bookmarks = ['norway/oslo']
    phone.has.bookmarks.push('norway/troms')
    await all(); await computer.save(home.remote)
    for (const d of [phone.has, computer.has]) expect([...d.bookmarks].sort()).toEqual(['norway/oslo', 'norway/troms'])
  })
  it('do not overwrite each other when they save at the same time', async () => {
    phone.find('norway#troll')
    computer.find('norway#fish')
    await Promise.all([phone.save(home.remote), computer.save(home.remote)])
    expect(names(home.data)).toEqual(['norway#fish', 'norway#troll'])
  })
  it('keep what is found while saving', async () => {
    phone.find('norway#troll')
    await phone.save({ read: home.remote.read, write: (d, v) => { phone.find('norway#fish'); return home.remote.write(d, v) } })
    await all()
    expect(names(computer.has)).toEqual(['norway#fish', 'norway#troll'])
  })
  it('start again also when that happens while saving', async () => {
    phone.find('norway#troll')
    await all()
    phone.find('norway#fish')
    await phone.save({ read: home.remote.read, write: (d, v) => { phone.again(); return home.remote.write(d, v) } })
    await all()
    for (const d of [phone.has, computer.has, home.data]) expect(names(d)).toEqual([])
  })
  it('lose nothing when a save fails', async () => {
    computer.find('norway#troll')
    await computer.save(home.remote)
    phone.find('norway#fish')
    await expect(phone.save({ read: home.remote.read, write: async () => { throw new Error('offline') } })).rejects.toThrow('offline')
    expect(names(phone.has)).toEqual(['norway#fish', 'norway#troll'])
    await all()
    expect(names(home.data)).toEqual(['norway#fish', 'norway#troll'])
  })
  it('fill the account again if it was emptied by somebody else than the visitor', async () => {
    phone.find('norway#troll'); phone.has.bookmarks = ['norway']
    await all()
    home = account()
    await phone.save(home.remote)
    expect(names(home.data)).toEqual(['norway#troll'])
    expect(home.data.bookmarks).toEqual(['norway'])
  })
})

describe('an emptied book', () => {
  it('can be brought back on the other device, with what only the account knew', async () => {
    const phone = device(), computer = device(), home = account()
    phone.find('norway#troll', 3); phone.has.stickers = ['norway/oslo']
    await phone.save(home.remote); await computer.save(home.remote)
    computer.find('norway#fish', 4)
    await computer.save(home.remote)
    phone.again()
    await phone.save(home.remote); await computer.save(home.remote)
    for (const d of [phone.has, computer.has, home.data]) { expect(names(d)).toEqual([]); expect(old(d)).toEqual(['norway#fish', 'norway#troll']); expect(d.before!.stickers).toEqual(['norway/oslo']) }
    computer.has.found = { ...computer.has.before!.found }
    computer.has.before = undefined
    await computer.save(home.remote); await phone.save(home.remote)
    for (const d of [phone.has, computer.has, home.data]) { expect(d.found).toEqual({ 'norway#troll': 3, 'norway#fish': 4 }); expect(d.before).toBeUndefined() }
  })
  it('is still there after starting again twice', async () => {
    const phone = device(), home = account()
    phone.find('norway#troll'); await phone.save(home.remote)
    phone.again(); await phone.save(home.remote)
    phone.find('norway#fish'); phone.again(); await phone.save(home.remote)
    expect(old(home.data)).toEqual(['norway#fish', 'norway#troll'])
  })
  it('is forgotten in the end', () => {
    const kept = (day: number) => read({ before: { found: { 'norway#a': 1 }, parties: [], stickers: [], day } }).before
    expect(kept(today())).toBeDefined()
    expect(kept(today() - KEEP)).toBeUndefined()
    for (const x of [7, [], { day: 'x' }, { day: today() }]) expect(read({ before: x })).toEqual(blank())
  })
  it('never costs a find, whatever two devices do', () => {
    let seed = 7
    const chance = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    const some = () => Object.fromEntries(Array.from({ length: chance(7) }, () => [`norway#${'abcdefghij'[chance(10)]}`, chance(50)]))
    const any = (): Doc => doc({ found: some(), round: chance(3), ...(chance(2) ? { before: { found: some(), parties: [], stickers: [], day: today() - chance(9) } } : {}) })
    for (let i = 0; i < 3000; i++) {
      const base = chance(3) ? any() : null, a = any(), b = any(), all = merge(base, a, b)
      expect([...new Set([...names(all), ...old(all)])].sort()).toEqual([...new Set([a, b].flatMap((d) => [...names(d), ...old(d)]))].sort())
      expect(old(all).filter((key) => key in all.found)).toEqual([])
      expect(merge(all, all, all)).toEqual(all)
    }
  })
})

describe('somebody else at the same computer', () => {
  it('does not get the finds of the last one, who gets them back', async () => {
    const pc = device(), hers = account(), his = account()
    pc.find('norway#troll'); await pc.save(hers.remote, 'her')
    pc.find('norway#fish') // never reached her account
    expect(pc.sync.setAside()).toBe(true)
    pc.has = doc(); pc.sync.forget()
    pc.sync.takeUp('him'); await pc.save(his.remote, 'him'); pc.sync.safe('him')
    expect(names(his.data)).toEqual([])
    pc.has = doc(); pc.sync.forget(); pc.reload() // he logs out
    pc.sync.takeUp('her')
    pc.reload(); pc.sync.takeUp('her') // also when the page was closed before it was saved
    await pc.save(hers.remote, 'her'); pc.sync.safe('her')
    expect(names(hers.data)).toEqual(['norway#fish', 'norway#troll'])
    pc.has = doc(); pc.sync.takeUp('her')
    expect(names(pc.has)).toEqual([])
  })
  it('only leaves an empty browser when the account has everything', async () => {
    const pc = device(), home = account()
    expect(await pc.sync.holds(home.remote)).toBe(false)
    pc.find('norway#troll'); await pc.save(home.remote)
    expect(await pc.sync.holds(home.remote)).toBe(true)
    pc.find('norway#fish')
    expect(await pc.sync.holds(home.remote)).toBe(false)
  })
})

describe('putting two books together', () => {
  it('keeps a sticker where it was put last', () => {
    const at = (x: number): [number, number, number, number] => [x, 0.5, 0, 3], base = doc({ placed: { a: at(0.1), b: at(0.1) } })
    expect(merge(base, doc({ placed: { a: at(0.2), b: at(0.1) } }), doc({ placed: { a: at(0.1), b: at(0.3), c: at(0.4) } })).placed).toEqual({ a: at(0.2), b: at(0.3), c: at(0.4) })
    expect(merge(base, base, doc()).placed).toEqual(base.placed) // an older version of the site leaves them out
    expect(read({ placed: { a: at(0.1), 'x y': at(0.1), b: [1, 2], c: 'no' } }).placed).toEqual({ a: at(0.1) })
  })
  it('keeps the stickers in the order they were earned', () => {
    expect(merge(null, doc({ stickers: ['c', 'a'] }), doc({ stickers: ['a', 'b'] })).stickers).toEqual(['a', 'b', 'c'])
  })
  it('never has more bookmarks than there is room for', () => {
    const many = (x: string) => Array.from({ length: 6 }, (_, i) => `${x}${i}`)
    expect(merge(null, doc({ bookmarks: many('a') }), doc({ bookmarks: many('b') })).bookmarks).toHaveLength(8)
  })
  it('shrugs off damaged values, and takes along what has moved', () => {
    for (const x of [null, undefined, 7, 'x', [], { found: [1], round: -3, bookmarks: {} }]) expect(read(x)).toEqual(blank())
    const { found, bookmarks } = read({ found: { 'norway#a': 3, 'norway/x#b; path=/': 3, 'norway#c': '3', 'old#d': 4 }, bookmarks: ['norway', 5, 'a b'] }, (k) => k.replace('old', 'new'))
    expect(found).toEqual({ 'norway#a': 3, 'new#d': 4 })
    expect(bookmarks).toEqual(['norway'])
  })
})
