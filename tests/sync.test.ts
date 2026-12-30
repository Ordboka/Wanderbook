import { beforeEach, describe, expect, it, vi } from 'vitest'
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
    again: () => { d.sync.again(); d.has = doc() },
    reload: () => { d.sync = start() },
    save: (remote: Remote, user = 'me') => { vi.stubGlobal('localStorage', storage); return d.sync.run(user, remote) },
  }
  d.reload()
  return d
}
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

describe('putting two books together', () => {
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
