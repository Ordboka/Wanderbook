// What the visitor has found, as this browser remembers it. That goes for everybody. For who is logged in,
// sync.ts keeps it the same as the copy in their account.

export interface ProgressStore {
  load(): Promise<Found>
  save(found: Found): Promise<void>
}
/** 'norway/oslo#tiger' → the day it was found (or, for a sight, first read about), in days since 1970. */
export type Found = Map<string, number>

export const secretKey = (path: string, id: string) => `${path}#${id}`
export const today = () => Math.floor(Date.now() / 864e5)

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
  /** Called when the visitor starts again, just before everything goes. */
  onClear?: () => void
  /** `moved` says which finds live in another place now. */
  constructor(private store: ProgressStore, private moved: ReadonlyMap<string, string> = new Map()) {}

  async load() {
    this.found = new Map([...await this.store.load()].map(([key, day]) => {
      const path = this.moved.get(key)
      if (!path) return [key, day]
      return [secretKey(path, key.slice(key.indexOf('#') + 1)), day]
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
  all = (): Found => new Map(this.found)
  /** What came from the account. */
  replace(found: Found) {
    this.found = new Map(found)
    void this.store.save(this.found)
    this.listeners.forEach((f) => f())
  }
  /** Starts again. The old book is laid away first; when that is impossible nothing happens, unless `anyway`. */
  clear(anyway = false) {
    const old: Before = { found: Object.fromEntries(this.found), parties: parties.all(), stickers: collected.all(), day: today() }
    if (!before.put(joined(before.get(), old)) && !anyway) return false
    this.onClear?.()
    this.replace(new Map())
    return true
  }
  /** What can be brought back, if there is anything that is not in the book by now. */
  lost() {
    const old = before.get(), n = Object.keys(old?.found ?? {}).filter((key) => !this.found.has(this.where(key))).length
    return old && n ? { n, until: new Date((old.day + KEEP) * 864e5) } : null
  }
  /** Puts the old book back, together with what was found since. */
  restore() {
    const old = before.get()
    if (!old) return
    const all = new Map(this.found)
    for (const [key, day] of Object.entries(old.found)) all.set(this.where(key), Math.min(day, all.get(this.where(key)) ?? Infinity))
    parties.replace([...new Set([...old.parties, ...parties.all()])])
    collected.replace([...new Set([...old.stickers, ...collected.all()])])
    this.replace(all)
    before.put(undefined) // last, so that there is always a copy somewhere
  }
  private where(key: string) {
    const path = this.moved.get(key)
    return path ? secretKey(path, key.slice(key.indexOf('#') + 1)) : key
  }
  onChange(f: () => void) {
    this.listeners.add(f)
  }
}

/** The book from before the visitor started again. It can be brought back for some months. */
export interface Before { found: Record<string, number>; parties: string[]; stickers: string[]; day: number }
export const KEEP = 90
/** Two old books in one. Starting again twice must not cost the first one. */
export function joined(a: Before | undefined, b: Before | undefined): Before | undefined {
  if (!a || !b) return a ?? b
  const found = { ...a.found }
  for (const [key, day] of Object.entries(b.found)) found[key] = Math.min(day, found[key] ?? Infinity)
  return { found, parties: [...new Set([...a.parties, ...b.parties])], stickers: [...new Set([...a.stickers, ...b.stickers])], day: Math.max(a.day, b.day) }
}
const BEFORE = 'wb_before'
export const before = {
  get(): Before | undefined {
    try {
      const old = JSON.parse(localStorage.getItem(BEFORE) ?? 'null') as Before | null
      return old?.found && Array.isArray(old.parties) && Array.isArray(old.stickers) && old.day > today() - KEEP ? old : undefined
    } catch { return undefined }
  },
  /** False when the browser refuses to keep it. */
  put(old: Before | undefined) {
    try { if (old) localStorage.setItem(BEFORE, JSON.stringify(old)); else localStorage.removeItem(BEFORE); return true } catch { return false }
  },
}

const keepers = new Set<() => void>()
/** Hears about new bookmarks and shows that have been seen. */
export const onKept = (f: () => void) => void keepers.add(f)
const kept = () => keepers.forEach((f) => f())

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
    this.replace([...all])
    kept()
  },
  replace(all: string[]) {
    marked = new Set(all)
    try { localStorage.setItem(MARKS, JSON.stringify(all)) } catch { /* then it lasts until the page is closed */ }
  },
}

/** Which places have had their big show. One that has not gets it on the next visit. They are kept in a cookie too, because the finds are:
 *  a browser that has one and not the other would give every show again. Four signs for each place, so that it stays small. */
const SEEN = 'wb_parties', SHOWN = 'shown'
export const sign = (path: string) => { let n = 7; for (const c of path) n = (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0; return (n % 36 ** 4).toString(36).padStart(4, '0') }
const shown = () => { try { return document.cookie.split('; ').find((c) => c.startsWith(`${SHOWN}=`))?.slice(SHOWN.length + 1) } catch { return undefined } }
let had: Set<string> | null = null
/** Of places that this version does not know, such as a country that is not out yet. */
let strange: string[] = []
export const parties = {
  /** `old` are places to leave in peace: they were complete before there were any shows. `now` tells where a place has moved to, and `all` are the places there are. */
  load(old: string[] = [], now = (path: string) => path, all: string[] = []) {
    const baked = shown()
    if (baked !== undefined) { const signs = new Set(baked.match(/.{4}/g)); had = new Set(all.filter((path) => signs.delete(sign(path)))); strange = [...signs]; return this.save() } // the cookie is as new as the finds are
    try { const seen = localStorage.getItem(SEEN); had = new Set<string>(seen ? (JSON.parse(seen) as string[]).map(now) : old); this.save() } catch { had ??= new Set(old) }
  },
  save() {
    try { localStorage.setItem(SEEN, JSON.stringify([...had!])) } catch { /* then it lasts until the page is closed */ }
    try { write(SHOWN, [...new Set([...had!].map(sign)), ...strange].join('')) } catch { /* same */ }
  },
  had: (path: string) => !!had?.has(path),
  mark(path: string, seen: boolean) {
    had ??= new Set()
    seen ? had.add(path) : had.delete(path)
    this.save()
    kept()
  },
  all: () => [...had ?? []],
  replace(all: string[]) { had = new Set(all); this.save() },
  clear() { strange = []; this.replace([]); kept() },
}

/** The stickers on the logbook, in the order they were earned. The logbook itself only knows the day. */
const STICKERS = 'wb_stickers'
export const collected = {
  /** All that are complete now, the newest last. What is new comes on top: by day, and on the same day a place before the one around it. */
  sort(all: { path: string; day: number }[]) {
    const before = this.all()
    const old = before.filter((path) => all.some((p) => p.path === path)), deep = (path: string) => path.split('/').length
    const now = [...old, ...all.filter((p) => !old.includes(p.path)).sort((a, b) => a.day - b.day || deep(b.path) - deep(a.path)).map((p) => p.path)]
    if (now.join() !== before.join()) this.replace(now)
    return now
  },
  all(): string[] { try { return JSON.parse(localStorage.getItem(STICKERS) ?? '[]') as string[] } catch { return [] } }, // then the days will have to do
  replace(all: string[]) { try { localStorage.setItem(STICKERS, JSON.stringify(all)) } catch { /* fine */ } },
}

/** A sticker that somebody has put somewhere: the middle of it in parts of the cover, how it is turned, and how many there were on that cover then. */
export type Put = [x: number, y: number, turn: number, n: number]
const PLACED = 'wb_placed'
/** The stickers that did not stay where the book had put them. */
export const placed = {
  all(): Record<string, Put> { try { return JSON.parse(localStorage.getItem(PLACED) ?? '{}') as Record<string, Put> } catch { return {} } },
  put(path: string, at: Put) { this.replace({ ...this.all(), [path]: at }); kept() },
  replace(all: Record<string, Put>) { try { localStorage.setItem(PLACED, JSON.stringify(all)) } catch { /* then the book decides */ } },
}
