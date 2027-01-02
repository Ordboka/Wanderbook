import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { backup, restoreBackup } from '@/core/backup'
import { bookmarks, collected, parties, placed, Progress } from '@/core/progress'
import { moved, places, journeys } from '@/core/registry'
import { blank, merge } from '@/core/sync'
import { legs } from '@/core/tickets'

const make = () => new Progress({ load: async () => new Map(), save: async () => {} })
beforeEach(() => {
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => storage.get(k), setItem: (k: string, v: string) => storage.set(k, v) })
  bookmarks.replace([])
  parties.replace([])
})
afterEach(() => vi.unstubAllGlobals())

it('round trips the catalogue, tickets, bookmarks, celebrations and sticker positions', async () => {
  const p = make(), q = make()
  for (const place of places.values()) for (const id of [...Object.keys(place.info.secrets), ...Object.keys(place.info.sights ?? {})]) p.add(place.path, id)
  for (const { voyage } of journeys()) for (const id of legs(voyage)) p.add('journeys/' + voyage.id, id)
  bookmarks.replace(['norway/oslo#tiger'])
  parties.replace(['norway/oslo'])
  collected.replace(['norway/oslo'])
  placed.put('norway/oslo', [0.4, 0.5, -5, 1.001])
  localStorage.setItem('token', 'dummy-token-never-export-451')
  const file = backup(p)
  expect(file).not.toContain('dummy-token-never-export-451')
  bookmarks.replace([]); parties.replace([]); collected.replace([]); placed.replace({})
  expect(await restoreBackup(q, file, async () => true)).toBe(true)
  expect(backup(q)).toBe(file)
})

it('rejects invalid files and respects cancellation without changes', async () => {
  const p = make()
  p.add('norway/oslo', 'tiger')
  const file = backup(p)
  for (const bad of ['{', '{"version":2}', JSON.stringify({ ...JSON.parse(file), placed: [['norway', [0, 4, 1, 1]]] })]) {
    await expect(restoreBackup(p, bad, async () => true)).rejects.toThrow()
  }
  expect(await restoreBackup(p, backup(make()), async () => false)).toBe(false)
  expect(backup(p)).toBe(file)
})

it('merges moved and duplicate finds, including changes during confirmation, and notifies sync', async () => {
  const p = make(), [old, path] = [...moved][0], current = path + '#' + old.split('#')[1]
  const data = { ...JSON.parse(backup(p)), finds: [[old, 8], [current, 6], [current, 9]] }
  const news = vi.fn()
  p.onChange(news)
  await restoreBackup(p, JSON.stringify(data), async () => { p.add('other', 'boat'); return true })
  expect(news).toHaveBeenCalledTimes(2)
  const doc = merge(null, { ...blank(), found: Object.fromEntries(p.all()) }, { ...blank(), found: { 'remote#boat': 1 } })
  expect(doc.found[current]).toBe(6)
  expect(doc.found['other#boat']).toBeDefined()
  expect(doc.found['remote#boat']).toBe(1)
})
