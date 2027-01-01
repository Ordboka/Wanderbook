import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { browserStore } from '@/core/storage'
import { encode, Progress } from '@/core/progress'
import { places } from '@/core/registry'

let jar: Map<string, string>
beforeEach(() => {
  jar = new Map()
  const data = new Map()
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
    removeItem: (k: string) => data.delete(k),
  })
  vi.stubGlobal('document', {
    get cookie() { return [...jar].map(([k,v]) => k + '=' + v).join('; ') },
    set cookie(value: string) { if (value.includes('max-age=0')) jar.delete(value.split('=')[0]) },
  })
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

it('migrates all countries, including split cookies, and leaves headers small', async () => {
  const all = new Map<string, number>()
  for (const p of places.values()) for (const id of [...Object.keys(p.info.secrets), ...Object.keys(p.info.sights ?? {})]) all.set(p.path + '#' + id, 20800)
  jar = encode(all)
  expect(jar.has('wb_norway.2')).toBe(true)
  jar.set('shown', 'abcd')
  jar.set('other', 'ok')
  const store = browserStore()
  expect(await store.load()).toEqual(all)
  expect(document.cookie).toBe('shown=abcd; other=ok')
  expect(await browserStore().load()).toEqual(all)
  await store.save(new Map())
  expect(await browserStore().load()).toEqual(new Map())
})

it('keeps legacy cookies on failure and merges partial saves with earlier dates', async () => {
  const store = browserStore()
  await store.load()
  await store.save(new Map([['norway/new#fish', 10], ['sweden#boat', 4]]))
  const db = indexedDB
  vi.stubGlobal('indexedDB', undefined)
  jar.set('wb_norway', 'old.fish-7')
  const blocked = browserStore()
  const data = await blocked.load()
  data.set('norway#tree', 8)
  await blocked.save(data)
  expect(jar.size).toBe(1)
  vi.stubGlobal('indexedDB', db)
  const p = new Progress(browserStore(), new Map([['norway/old#fish', 'norway/new']]))
  await p.load()
  expect(p.all()).toEqual(new Map([['norway/new#fish', 7], ['norway#tree', 8], ['sweden#boat', 4]]))
  expect(jar.size).toBe(0)
})

it('recovers an interrupted reset and commits rapid snapshots in order', async () => {
  localStorage.setItem('wb_pending_finds', JSON.stringify({entries: [], partial: false}))
  jar.set('wb_norway', 'old.fish-7')
  const store = browserStore()
  expect(await store.load()).toEqual(new Map())
  const data = new Map([['norway#fish', 5]])
  const a = store.save(data)
  data.clear()
  await Promise.all([a, store.save(data)])
  expect(await browserStore().load()).toEqual(new Map())
})

it('keeps the original cookies until a failed migration can be retried', async () => {
  jar.set('wb_norway', 'old.fish-7')
  const put = IDBObjectStore.prototype.put
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(function (this: IDBObjectStore, value, key) {
    const request = put.call(this, value, key)
    this.transaction.abort()
    return request
  })
  const expected = new Map([['norway/old#fish', 7]])
  expect(await browserStore().load()).toEqual(expected)
  expect(jar.get('wb_norway')).toBe('old.fish-7')
  expect(await browserStore().load()).toEqual(expected)
  expect(jar.size).toBe(0)
  expect(await browserStore().load()).toEqual(expected)
})
