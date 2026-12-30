// Keeps what this browser remembers and what the account remembers the same. Knows nothing about where the account lives.
import { MOST_BOOKMARKS } from './progress'

export interface Doc {
  /** 'norway/oslo#tiger' → the day it was found. */
  found: Record<string, number>
  /** Goes up when the visitor starts again. Finds only disappear for this reason, never because they are missing: Safari throws cookies away. */
  round: number
  bookmarks: string[]
  parties: string[]
  /** In the order they were earned. */
  stickers: string[]
}
export type Local = Omit<Doc, 'round'>
export const blank = (): Doc => ({ found: {}, round: 0, bookmarks: [], parties: [], stickers: [] })

/** Whatever is or is not in there, this makes a proper Doc of it. A strange key would break the cookies. */
export function read(data: unknown, now: (key: string) => string = (key) => key): Doc {
  const { found, round, ...lists } = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>
  const list = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((k): k is string => typeof k === 'string' && /^[\w/-]+(#[\w-]+)?$/.test(k)).map(now))] : [])
  const days = Object.entries(found && typeof found === 'object' ? found : {}).filter(([key, day]) => /^[\w/-]+#[\w-]+$/.test(key) && Number.isInteger(day) && day >= 0)
  return { found: Object.fromEntries(days.map(([key, day]) => [now(key), day as number])), round: Number.isInteger(round) ? Math.max(0, round as number) : 0, bookmarks: list(lists.bookmarks), parties: list(lists.parties), stickers: list(lists.stickers) }
}

/** In both, or new in one of them. What was there last time and is gone from one has been taken away. */
const both = (base: string[], a: string[], b: string[]) => [...new Set([...a, ...b])].filter((x) => !base.includes(x) || (a.includes(x) && b.includes(x)))

/** `base` is what the two agreed on last time, if there was one. Without it nothing is ever taken away. */
export function merge(base: Doc | null, mine: Doc, theirs: Doc): Doc {
  const round = Math.max(mine.round, theirs.round), found: Record<string, number> = {}, old = base ?? blank()
  for (const doc of [theirs, mine]) for (const [key, day] of Object.entries(doc.found)) {
    // From before the visitor started again. Only what this browser had not told anybody about yet is new.
    if (doc.round < round && (doc === theirs || key in old.found)) continue
    found[key] = Math.min(day, found[key] ?? Infinity)
  }
  return { found, round, bookmarks: both(old.bookmarks, theirs.bookmarks, mine.bookmarks).slice(0, MOST_BOOKMARKS), parties: both(old.parties, theirs.parties, mine.parties), stickers: both(old.stickers, theirs.stickers, mine.stickers) }
}

const text = (d: Doc) => JSON.stringify([Object.entries(d.found).sort(([a], [b]) => (a < b ? -1 : 1)), d.round, [...d.bookmarks].sort(), [...d.parties].sort(), d.stickers])
const same = (a: Doc, b: Doc) => text(a) === text(b)

/** The copy in the account. */
export interface Remote {
  read(): Promise<{ data: unknown; version: number } | null>
  /** Only if it is still at `version`, where 0 is not there yet. False when another device was first. */
  write(doc: Doc, version: number): Promise<boolean>
}
export interface Browser { read(): Local; write(doc: Doc): void }

const STATE = 'wb_sync'
/** Whose finds these are, and what was the same last time. Kept with the finds, so that also what is found offline gets there later. */
interface State { user: string; round: number; base: Doc | null }
export class Sync {
  private state: State | null = null
  constructor(private browser: Browser, private now?: (key: string) => string) {
    try {
      const kept = JSON.parse(localStorage.getItem(STATE) ?? 'null') as State | null
      if (kept?.user) this.state = { user: kept.user, round: kept.round || 0, base: kept.base && read(kept.base, now) }
    } catch { /* then the two are put together, and nothing is lost */ }
  }
  private save() { try { localStorage.setItem(STATE, JSON.stringify(this.state)) } catch { /* same */ } }
  get owner() { return this.state?.user }
  forget() { this.state = null; try { localStorage.removeItem(STATE) } catch { /* same */ } }
  /** The visitor starts again. */
  again() { if (this.state) { this.state.round++; this.save() } }

  async run(user: string, remote: Remote) {
    for (let tries = 0; tries < 5; tries++) {
      const row = await remote.read()
      const last = this.state?.user === user ? this.state : null, theirs = read(row?.data, this.now)
      const mine: Doc = { ...this.browser.read(), round: last?.round ?? 0 }
      const all = merge(row && last ? last.base : null, mine, theirs)
      const state: State = this.state = { user, round: all.round, base: row && theirs }
      if (!same(all, mine)) this.browser.write(all)
      this.save()
      if (row && same(all, theirs)) return
      if (await remote.write(all, row?.version ?? 0)) {
        if (this.state === state) { state.base = all; this.save() }
        return
      }
    }
    throw new Error('Another device keeps saving at the same time')
  }
}
