import { decode, retireFinds, type Found, type ProgressStore } from './progress'

const pending = 'wb_pending_finds'

function openBook() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('wanderbook', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('progress')
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Storage upgrade blocked'))
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}

// Wait for commit, not just the success of the put request.
function book(db: IDBDatabase, value?: Found) {
  return new Promise<Found>((resolve, reject) => {
    const tx = db.transaction('progress', value ? 'readwrite' : 'readonly')
    const store = tx.objectStore('progress')
    const request = value ? store.put(value, 'finds') : store.get('finds')
    tx.onabort = () => reject(tx.error)
    tx.oncomplete = () => resolve(value ?? request.result ?? new Map())
  })
}

export function browserStore(): ProgressStore {
  let db: IDBDatabase | undefined
  let cookies = ''
  let latest = 0
  let partialBook = false
  return {
    async load() {
      let saved: Found = new Map()
      try {
        db = await openBook()
        saved = await book(db)
      } catch (error) {
        db?.close()
        db = undefined
        partialBook = true
        console.warn('Cannot read saved finds', error)
      }
      try { cookies = document.cookie } catch { /* cookies disabled */ }
      const legacy = decode(cookies)
      for (const [key, day] of legacy) saved.set(key, Math.min(day, saved.get(key) ?? day))
      // A pending snapshot includes intentional resets, even when it is empty.
      let resumed = false
      try {
        const raw = localStorage.getItem(pending)
        if (raw !== null) {
          const { entries, partial } = JSON.parse(raw)
          const copy: Found = new Map(entries)
          if (partial) for (const [key, day] of copy) saved.set(key, Math.min(day, saved.get(key) ?? day))
          else { saved = copy; partialBook = false }
          resumed = true
        }
      } catch { /* storage disabled */ }
      if (!legacy.size) cookies = ''
      if (db && (legacy.size || resumed)) await this.save(saved)
      return saved
    },
    async save(found) {
      const snapshot = new Map(found), mine = ++latest
      if (!snapshot.size) partialBook = false // explicit reset overrides any inaccessible older copy
      const raw = JSON.stringify({ entries: [...snapshot], partial: partialBook })
      // Cover reloads between the synchronous UI update and transaction commit.
      try { localStorage.setItem(pending, raw) } catch { /* IndexedDB may still work */ }
      if (!db) return
      try {
        await book(db, snapshot)
        if (mine !== latest) return
        if (cookies) {
          const check = await book(db)
          if (mine !== latest || check.size !== snapshot.size || [...snapshot].some(([k, v]) => check.get(k) !== v)) return
          retireFinds(cookies)
          cookies = ''
        }
        try { if (localStorage.getItem(pending) === raw) localStorage.removeItem(pending) } catch { /* disabled */ }
      } catch (error) { console.warn('Could not persist finds in IndexedDB', error) }
    },
  }
}
