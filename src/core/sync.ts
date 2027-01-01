// Keeps what this browser remembers and what the account remembers the same. Knows nothing about where the account lives.
import { joined, KEEP, MOST_BOOKMARKS, today, type Before, type Put } from './progress'

export interface Doc {
  /** 'norway/oslo#tiger' → the day it was found. */
  found: Record<string, number>
  /** Goes up when the visitor starts again. Finds only disappear for this reason, never because they are missing: Safari throws cookies away. */
  round: number
  bookmarks: string[]
  parties: string[]
  /** In the order they were earned. */
  stickers: string[]
  /** Where the visitor has put them, for those that were moved. */
  placed?: Record<string, Put>
  /** What was in the book before the visitor started again, and is not in it now. */
  before?: Before
}
export type Local = Omit<Doc, 'round'>
export const blank = (): Doc => ({ found: {}, round: 0, bookmarks: [], parties: [], stickers: [] })

/** Whatever is or is not in there, this makes a proper Doc of it. A strange key would break the cookies. */
export function read(data: unknown, now: (key: string) => string = (key) => key): Doc {
  const { found, round, ...lists } = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>
  const list = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((k): k is string => typeof k === 'string' && /^[\w/-]+(#[\w-]+)?$/.test(k)).map(now))] : [])
  const days = Object.entries(found && typeof found === 'object' ? found : {}).filter(([key, day]) => /^[\w/-]+#[\w-]+$/.test(key) && Number.isInteger(day) && day >= 0)
  const old = lists.before as Partial<Before> | undefined, day = Number(old?.day)
  // Read like a book of its own.
  const before = old && typeof old === 'object' && day > today() - KEEP ? (({ found, parties, stickers }) => ({ found, parties, stickers, day }))(read({ ...old, before: undefined }, now)) : undefined
  const where = Object.entries(lists.placed && typeof lists.placed === 'object' ? lists.placed : {}).filter(([key, put]) => /^[\w/-]+$/.test(key) && Array.isArray(put) && put.length === 4 && put.every(Number.isFinite)).map(([key, put]) => [now(key), put as Put])
  return { ...(before && Object.keys(before.found).length ? { before } : {}), ...(where.length ? { placed: Object.fromEntries(where) } : {}), found: Object.fromEntries(days.map(([key, day]) => [now(key), day as number])), round: Number.isInteger(round) ? Math.max(0, round as number) : 0, bookmarks: list(lists.bookmarks), parties: list(lists.parties), stickers: list(lists.stickers) }
}

/** In both, or new in one of them. What was there last time and is gone from one has been taken away. */
const both = (base: string[], a: string[], b: string[]) => [...new Set([...a, ...b])].filter((x) => !base.includes(x) || (a.includes(x) && b.includes(x)))

/** `base` is what the two agreed on last time, if there was one. Without it nothing is ever taken away.
 *  A find that is in either of them always ends up in `found` or in `before`. */
export function merge(base: Doc | null, mine: Doc, theirs: Doc): Doc {
  const round = Math.max(mine.round, theirs.round), found: Record<string, number> = {}, gone: Record<string, number> = {}, old = base ?? blank()
  for (const doc of [theirs, mine]) for (const [key, day] of Object.entries(doc.found)) {
    // From before the visitor started again. Only what this browser had not told anybody about yet is new.
    if (doc.round < round && (doc === theirs || key in old.found)) { gone[key] = Math.min(day, gone[key] ?? Infinity); continue }
    found[key] = Math.min(day, found[key] ?? Infinity)
  }
  let before = joined(mine.before, theirs.before)
  if (Object.keys(gone).length) before = joined(before, { found: gone, parties: [], stickers: [], day: before?.day ?? today() })
  const left = Object.entries(before?.found ?? {}).filter(([key]) => !(key in found))
  // Whoever moved it since last time decides.
  const put = { ...theirs.placed }
  for (const [key, at] of Object.entries(mine.placed ?? {})) if (!put[key] || String(at) !== String(old.placed?.[key])) put[key] = at
  return { ...(Object.keys(put).length ? { placed: put } : {}), ...(before && left.length ? { before: { ...before, found: Object.fromEntries(left) } } : {}), found, round, bookmarks: both(old.bookmarks, theirs.bookmarks, mine.bookmarks).slice(0, MOST_BOOKMARKS), parties: both(old.parties, theirs.parties, mine.parties), stickers: both(old.stickers, theirs.stickers, mine.stickers) }
}

const days = (found: Record<string, number>) => Object.entries(found).sort(([a], [b]) => (a < b ? -1 : 1))
const text = (d: Doc) => JSON.stringify([days(d.found), d.round, [...d.bookmarks].sort(), [...d.parties].sort(), d.stickers, Object.entries(d.placed ?? {}).sort(([a], [b]) => (a < b ? -1 : 1)), d.before && [days(d.before.found), [...d.before.parties].sort(), d.before.stickers, d.before.day]])
const same = (a: Doc, b: Doc) => text(a) === text(b)

/** The copy in the account. */
export interface Remote {
  read(): Promise<{ data: unknown; version: number } | null>
  /** Only if it is still at `version`, where 0 is not there yet. False when another device was first. */
  write(doc: Doc, version: number): Promise<boolean>
}
export interface Browser { read(): Local; write(doc: Doc): void }

const STATE = 'wb_sync', ASIDE = 'wb_aside'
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

  // ---- Somebody else logs in
  private aside() { try { return (JSON.parse(localStorage.getItem(ASIDE) ?? 'null') ?? {}) as Record<string, { state: State; doc: Local }> } catch { return {} } }
  private lay(all: ReturnType<Sync['aside']>) { try { localStorage.setItem(ASIDE, JSON.stringify(all)); return true } catch { return false } }
  /** What is here waits for the one it belongs to, for some of it may not have reached their account. False when that is impossible. */
  setAside() { return !this.state || this.lay({ ...this.aside(), [this.state.user]: { state: this.state, doc: this.browser.read() } }) }
  /** What waited for this visitor is back. It stays aside too until it is safe in the account: see `safe`. */
  takeUp(user: string) {
    const mine = this.aside()[user]
    if (!mine) return
    if (this.state?.user !== user) this.state = { ...mine.state, base: mine.state.base && read(mine.state.base, this.now) }
    this.browser.write(merge(null, { ...read(mine.doc, this.now), round: 0 }, { ...this.browser.read(), round: 0 }))
    this.save()
  }
  safe(user: string) {
    const { [user]: mine, ...others } = this.aside()
    if (mine) this.lay(others)
  }
  /** Asks the account itself whether everything that is here is there. */
  async holds(remote: Remote) {
    const row = await remote.read()
    if (!row) return false
    const theirs = read(row.data, this.now), mine = this.browser.read(), there = { ...theirs.before?.found, ...theirs.found }
    return Object.keys(mine.found).every((key) => key in theirs.found) && Object.keys(mine.before?.found ?? {}).every((key) => key in there)
  }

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
