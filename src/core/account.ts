// Logging in, for who wants the same Wanderbook on several devices. Google says who it is, Supabase keeps the finds.
// How to set it up is in docs/accounts.md. Without a server in server.json there is nothing to log in to, and nothing to see.
import type { SupabaseClient } from '@supabase/supabase-js'
import { before, bookmarks, collected, onKept, parties, placed, type Progress } from './progress'
import { Sync, type Remote } from './sync'
import server from './server.json'

const URL = import.meta.env.VITE_SUPABASE_URL || server.url, KEY = import.meta.env.VITE_SUPABASE_KEY || server.key
const LOGIN = 'wb_login', BACK = 'wb_login_back'
const stored = (key: string, box: () => Storage = () => localStorage) => { try { return box().getItem(key) } catch { return null } }

export class Account {
  readonly possible = !!URL && !!KEY
  /** Who is logged in, also while there is no connection. */
  user?: { id: string; email?: string }
  state: 'saved' | 'saving' | 'waiting' = 'saving'
  busy = false
  /** The last thing that went wrong. */
  note = ''
  private sync: Sync
  private listeners = new Set<() => void>()
  private code: string | null = null
  private failed = false
  private applying = false
  private timer = 0
  private due = false
  private last = 0
  private line: Promise<unknown> = Promise.resolve()

  constructor(private progress: Progress, now: (key: string) => string, private say: (text: string) => void, private ask: (question: { title: string; text: string; go: string; stay: string }) => Promise<boolean>) {
    this.sync = new Sync({
      read: () => ({ found: Object.fromEntries(progress.all()), bookmarks: [...bookmarks.all()], parties: parties.all(), stickers: collected.all(), placed: placed.all(), before: before.get() }),
      write: (doc) => {
        this.applying = true
        try {
          // The finds last: they make everybody look at the rest.
          if (doc.before) before.put(doc.before)
          bookmarks.replace(doc.bookmarks); parties.replace(doc.parties); collected.replace(doc.stickers); placed.replace(doc.placed ?? {})
          progress.replace(new Map(Object.entries(doc.found)))
          if (!doc.before) before.put(undefined)
        } finally { this.applying = false }
      },
    }, now)
    this.arrive()
    if (!this.possible) return
    progress.onClear = () => this.sync.again()
    const news = () => { if (!this.applying) this.soon(1500) }
    progress.onChange(news)
    onKept(news)
    addEventListener('online', () => this.soon(0))
    document.addEventListener('visibilitychange', () => {
      if (document.hidden ? this.due : Date.now() - this.last > 30_000) this.soon(0)
    })
  }
  onChange(f: () => void) { this.listeners.add(f) }
  private told() { this.listeners.forEach((f) => f()) }

  /** Back from Google. The address has to be clean again before anybody reads which place it is about. */
  private arrive() {
    const back = stored(BACK, () => sessionStorage)
    if (back === null) return
    const asked = new URLSearchParams(location.search)
    sessionStorage.removeItem(BACK)
    this.code = asked.get('code')
    this.failed = asked.has('error')
    if (this.code || this.failed) history.replaceState(null, '', back)
  }
  private client?: Promise<SupabaseClient>
  /** Only who logs in has to fetch all this. */
  private connect() {
    return this.client ??= import('@supabase/supabase-js').then(({ createClient }) => {
      const client = createClient(URL, KEY, { auth: { flowType: 'pkce', detectSessionInUrl: false, storageKey: LOGIN } })
      client.auth.onAuthStateChange((event) => {
        if (event !== 'SIGNED_OUT' || this.busy || !this.user) return
        // In another tab, where the finds may have been cleared away too. This one still remembers them.
        if (!stored('wb_sync')) return location.reload()
        this.user = undefined // the login has expired. The finds stay
        this.told()
      })
      return client
    }).catch((error) => { this.client = undefined; throw error })
  }

  /** When it is known what the account remembers. Without a connection, or without an account, that is at once or never: do not wait long. */
  ready: Promise<void> = Promise.resolve()
  start() { return (this.ready = this.begin()) }
  private async begin() {
    if (!this.possible) return
    const fresh = this.code
    if (this.failed) this.say('You are not logged in. Your finds are still kept in this browser.')
    if (fresh) try {
      const { error } = await (await this.connect()).auth.exchangeCodeForSession(fresh)
      if (error) throw error
    } catch (error) {
      console.error(error)
      this.say('Logging in did not work. Your finds are still kept in this browser.')
    }
    try { this.user = (JSON.parse(stored(LOGIN) ?? 'null') as { user?: Account['user'] } | null)?.user } catch { /* not logged in, then */ }
    if (!this.user) return
    const user = this.user
    if (this.sync.owner && this.sync.owner !== user.id) {
      const n = this.progress.all().size
      if ((n || before.get()) && !await this.ask({ title: 'Whose finds are these?', text: `There are ${n} finds in this browser from another account. They can be added to yours, or put aside until that account logs in here again.`, go: 'Add them to mine', stay: 'Put them aside' })) {
        if (!this.sync.setAside()) return this.refuse('You are not logged in: this browser has no room to put the other finds aside.')
        this.empty()
      }
      this.sync.forget()
    }
    this.sync.takeUp(user.id)
    this.told()
    await this.now()
    if (fresh && this.user) this.say(this.state === 'saved' ? 'Logged in. Your finds are now saved in your account.' : 'Logged in. Your finds will be saved as soon as there is a connection.')
  }
  /** Better not logged in than somebody’s finds gone. */
  private async refuse(why: string) {
    this.user = undefined
    try { await (await this.connect()).auth.signOut({ scope: 'local' }) } catch (error) { console.error(error) }
    this.say(why)
    this.told()
  }
  async login() {
    this.note = ''
    try {
      sessionStorage.setItem(BACK, location.pathname)
      const { error } = await (await this.connect()).auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/`, queryParams: { prompt: 'select_account' } } })
      if (error) throw error
    } catch (error) {
      console.error(error)
      this.note = 'It did not work. Try again later'
      this.told()
    }
  }
  /** The next person at this computer starts with a book of their own. */
  async logout() {
    await this.while(async (client) => {
      await this.now()
      // Saved is what we think. Before anything is thrown away here, the account itself has to say so.
      if (this.state !== 'saved' || !await this.sync.holds(await this.remote(this.user!.id)).catch(() => false)) throw new Error('Not saved yet, so not logged out')
      this.sync.forget()
      this.empty()
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) { await this.now(); throw new Error('Logging out did not work') }
      this.user = undefined
    })
  }
  /** Everything in the account goes. What is in this browser stays. */
  async remove() {
    await this.while(async (client) => {
      // What only the account has, from another device, has to be here first.
      await this.now()
      if (this.state !== 'saved') throw new Error('No connection, so nothing is deleted')
      const { error } = await client.rpc('delete_account')
      if (error) throw new Error('Could not delete it. Try again later', { cause: error })
      this.sync.forget()
      this.user = undefined
      await client.auth.signOut({ scope: 'local' })
      try { localStorage.removeItem(LOGIN) } catch { /* then it was not there */ }
    })
  }
  private async while(work: (client: SupabaseClient) => Promise<void>) {
    if (this.busy) return
    this.busy = true
    this.note = ''
    this.told()
    try { await work(await this.connect()) } catch (error) { console.error(error); this.note = error instanceof Error ? error.message : String(error) }
    this.busy = false
    this.told()
  }
  private empty() {
    this.applying = true
    try { bookmarks.replace([]); parties.replace([]); collected.replace([]); placed.replace({}); before.put(undefined); this.progress.replace(new Map()) } finally { this.applying = false }
  }

  private soon(ms: number) {
    if (!this.user || this.busy) return
    this.due = true
    clearTimeout(this.timer)
    this.timer = window.setTimeout(() => void this.now(), ms)
  }
  /** One at a time. */
  private now() { return (this.line = this.line.then(() => this.save())) }
  private async save() {
    const user = this.user
    if (!user) return
    clearTimeout(this.timer)
    this.due = false
    this.state = 'saving'
    this.told()
    try {
      await this.sync.run(user.id, await this.remote(user.id))
      this.sync.safe(user.id)
      this.state = 'saved'
      this.last = Date.now()
    } catch (error) {
      console.warn('Not saved in the account yet.', error)
      this.state = 'waiting'
      this.soon(60_000)
    }
    this.told()
  }
  private async remote(id: string): Promise<Remote> {
    const client = await this.connect(), table = () => client.from('progress')
    return {
      async read() {
        const { data, error } = await table().select('data, version').eq('user_id', id).maybeSingle()
        if (error) throw error
        return data as { data: unknown; version: number } | null
      },
      async write(doc, version) {
        if (!version) {
          const { error } = await table().insert({ user_id: id, data: doc, version: 1 })
          if (error && error.code !== '23505') throw error // 23505: another device made it a moment ago
          return !error
        }
        const { data, error } = await table().update({ data: doc, version: version + 1 }).eq('user_id', id).eq('version', version).select('version')
        if (error) throw error
        return data.length > 0
      },
    }
  }
}
