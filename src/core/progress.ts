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
//   wm_norway   = .troll-fys.ship-fys~oslo.tiger-fys~oslo/sagene.saw-fyt
//   wm_norway.2 = tromso.aurora-fyu
const PREFIX = 'wm_'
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
      photos.move(key, secretKey(path, id))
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

// Logbook photos are far too big for cookies, and losing them costs nothing but a picture.
const album = (key: string) => `wm_photo:${key}`
export const photos = {
  get(path: string, id: string) {
    try { return localStorage.getItem(album(secretKey(path, id))) } catch { return null }
  },
  set(path: string, id: string, url: string) {
    try { localStorage.setItem(album(secretKey(path, id)), url) } catch { /* full or blocked: the stamp is enough */ }
  },
  move(from: string, to: string) {
    try { const url = localStorage.getItem(album(from)); if (url) { localStorage.setItem(album(to), url); localStorage.removeItem(album(from)) } } catch { /* fine */ }
  },
  clear() {
    try { Object.keys(localStorage).filter((k) => k.startsWith('wm_photo:')).forEach((k) => localStorage.removeItem(k)) } catch { /* fine */ }
  },
}

/** Which places have had their big show. One that has not gets it on the next visit. */
const SEEN = 'wm_parties'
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
