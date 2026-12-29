// What the visitor has found. Everything goes through ProgressStore, so a logged-in, database
// backed store can replace the cookies later without the rest of the app noticing.

export interface ProgressStore {
  load(): Promise<Found>
  save(found: Found): Promise<void>
}
/** 'norway/oslo#tiger' → the day it was found (or, for a sight, first read about), in days since 1970. */
export type Found = Map<string, number>

export const secretKey = (path: string, id: string) => `${path}#${id}`
const today = () => Math.floor(Date.now() / 864e5)

// A cookie holds about 4 KB. Each country gets its own, and a second or third when it is full:
//   wb_norway   = .troll-fys.ship-fys~oslo.tiger-fys~oslo/sagene.saw-fyt
//   wb_norway.2 = tromso.aurora-fyu
const PREFIX = 'wb_'
const FULL = 3600
const YEAR = 60 * 60 * 24 * 365

export function encode(found: Found): Map<string, string> {
  const books = new Map<string, Map<string, string[]>>()
  for (const [key, day] of found) {
    const [path, id] = key.split('#')
    const [country, ...rest] = path.split('/')
    if (!books.has(country)) books.set(country, new Map())
    const pages = books.get(country)!, page = rest.join('/')
    if (!pages.has(page)) pages.set(page, [])
    pages.get(page)!.push(`${id}-${day.toString(36)}`)
  }
  const jar = new Map<string, string>()
  for (const [country, pages] of books) {
    let n = 1, value = ''
    for (const [page, ids] of pages) {
      const text = [page, ...ids].join('.')
      if (value && value.length + text.length > FULL) { n++; value = '' }
      value += (value && '~') + text
      jar.set(PREFIX + country + (n > 1 ? `.${n}` : ''), value)
    }
  }
  return jar
}

export function decode(cookies: string): Found {
  const found: Found = new Map()
  for (const pair of cookies.split('; ')) {
    const at = pair.indexOf('=')
    if (at < 0 || !pair.startsWith(PREFIX)) continue
    const country = pair.slice(PREFIX.length, at).split('.')[0]
    for (const page of pair.slice(at + 1).split('~')) {
      const [rest, ...ids] = page.split('.')
      for (const entry of ids) {
        const cut = entry.lastIndexOf('-')
        const day = parseInt(entry.slice(cut + 1), 36)
        if (cut > 0 && Number.isFinite(day)) found.set(secretKey(rest ? `${country}/${rest}` : country, entry.slice(0, cut)), day)
      }
    }
  }
  return found
}

const write = (name: string, value: string, age = YEAR) => (document.cookie = `${name}=${value}; path=/; max-age=${age}; SameSite=Lax`)

export const cookieStore: ProgressStore = {
  load: async () => decode(document.cookie),
  async save(found) {
    const books = encode(found)
    for (const [name, value] of books) write(name, value)
    for (const pair of document.cookie.split('; ')) {
      const name = pair.split('=')[0]
      if (name.startsWith(PREFIX) && !books.has(name)) write(name, '', 0)
    }
  },
}

export class Progress {
  private found: Found = new Map()
  private listeners = new Set<() => void>()
  /** `moved` says which finds live in another place now. */
  constructor(private store: ProgressStore, private moved: ReadonlyMap<string, string> = new Map()) {}

  async load() {
    this.found = new Map([...await this.store.load()].map(([key, day]) => {
      const path = this.moved.get(key)
      if (!path) return [key, day]
      const id = key.slice(key.indexOf('#') + 1)
      void photos.move(key, secretKey(path, id))
      return [secretKey(path, id), day]
    }))
    // Browsers expire cookies; every visit renews them.
    if (this.found.size) await this.store.save(this.found)
  }
  get empty() { return this.found.size === 0 }
  has = (path: string, id: string) => this.found.has(secretKey(path, id))
  when = (path: string, id: string) => {
    const day = this.found.get(secretKey(path, id))
    return day === undefined ? undefined : new Date(day * 864e5)
  }
  /** True when this is news. */
  add(path: string, id: string) {
    if (this.has(path, id)) return false
    this.found.set(secretKey(path, id), today())
    void this.store.save(this.found)
    this.listeners.forEach((f) => f())
    return true
  }
  clear() {
    this.found.clear()
    void this.store.save(this.found)
    this.listeners.forEach((f) => f())
  }
  onChange(f: () => void) {
    this.listeners.add(f)
  }
}

// Its photos are far too big for cookies, and too many for localStorage. Losing them costs nothing but a picture.
const PHOTOS = 'photos'
let opened: Promise<IDBDatabase> | undefined
const album = () => (opened ??= new Promise((yes, no) => {
  const ask = indexedDB.open('wanderbook', 1)
  ask.onupgradeneeded = () => ask.result.createObjectStore(PHOTOS)
  ask.onsuccess = () => yes(ask.result)
  ask.onerror = () => no(ask.error)
}))
/** Null when the browser has no room or does not allow it: then the stamp is enough. */
async function use<R>(mode: IDBTransactionMode, f: (store: IDBObjectStore) => IDBRequest<R>): Promise<R | null> {
  try {
    const ask = f((await album()).transaction(PHOTOS, mode).objectStore(PHOTOS))
    return await new Promise((yes, no) => { ask.onsuccess = () => yes(ask.result); ask.onerror = () => no(ask.error) })
  } catch { return null }
}
export const photos = {
  get: async (path: string, id: string) => (await use<string | undefined>('readonly', (s) => s.get(secretKey(path, id)))) ?? null,
  /** The first visit counts: a replay changes nothing. */
  async add(path: string, id: string, url: string) { await use('readwrite', (s) => s.add(url, secretKey(path, id))) },
  async move(from: string, to: string) {
    const url = await use<string | undefined>('readonly', (s) => s.get(from))
    if (!url) return
    await use('readwrite', (s) => s.put(url, to))
    await use('readwrite', (s) => s.delete(from))
  },
  async clear() {
    await use('readwrite', (s) => s.clear())
  },
}

/** The pages of the logbook with a bookmark: 'norway/oslo' for a place, 'norway/oslo#tiger' for something in it. */
const MARKS = 'wb_bookmarks'
let marked: Set<string> | null = null
/** As many as fit side by side above the logbook on a phone. */
export const MOST_BOOKMARKS = 8
export const bookmarks = {
  all() {
    if (!marked) try { marked = new Set(JSON.parse(localStorage.getItem(MARKS) ?? '[]') as string[]) } catch { marked = new Set() }
    return marked
  },
  /** Puts one in, or takes it out. */
  toggle(key: string) {
    const all = this.all()
    if (!all.delete(key)) all.add(key)
    try { localStorage.setItem(MARKS, JSON.stringify([...all])) } catch { /* then it lasts until the page is closed */ }
  },
}

/** Which places have had their big show. One that has not gets it on the next visit. */
const SEEN = 'wb_parties'
let had: Set<string> | null = null
export const parties = {
  /** `old` are places to leave in peace: they were complete before there were any shows. `now` tells where a place has moved to. */
  load(old: string[] = [], now = (path: string) => path) {
    try { const kept = localStorage.getItem(SEEN); had = new Set<string>(kept ? (JSON.parse(kept) as string[]).map(now) : old); if (!kept) this.save() } catch { had ??= new Set(old) }
  },
  save() { try { localStorage.setItem(SEEN, JSON.stringify([...had!])) } catch { /* then it lasts until the page is closed */ } },
  had: (path: string) => !!had?.has(path),
  mark(path: string, seen: boolean) {
    had ??= new Set()
    seen ? had.add(path) : had.delete(path)
    this.save()
  },
  clear() { had = new Set(); this.save() },
}

/** The stickers on the logbook, in the order they were earned. The logbook itself only knows the day. */
const STICKERS = 'wb_stickers'
export const collected = {
  /** All that are complete now, the newest last. What is new comes on top: by day, and on the same day a place before the one around it. */
  sort(all: { path: string; day: number }[]) {
    let kept: string[] = []
    try { kept = JSON.parse(localStorage.getItem(STICKERS) ?? '[]') as string[] } catch { /* then the days will have to do */ }
    const old = kept.filter((path) => all.some((p) => p.path === path)), deep = (path: string) => path.split('/').length
    const now = [...old, ...all.filter((p) => !old.includes(p.path)).sort((a, b) => a.day - b.day || deep(b.path) - deep(a.path)).map((p) => p.path)]
    try { if (now.join() !== kept.join()) localStorage.setItem(STICKERS, JSON.stringify(now)) } catch { /* fine */ }
    return now
  },
}
