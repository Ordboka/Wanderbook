import { bookmarks, collected, parties, placed, MOST_BOOKMARKS, type Progress, type Put } from './progress'
import { lookup, moved } from './registry'

export function backup(progress: Progress) {
  return JSON.stringify({
    version: 1, finds: [...progress.all()], bookmarks: [...bookmarks.all()],
    parties: parties.all(), stickers: collected.all(), placed: Object.entries(placed.all()),
  })
}

function check(ok: unknown): asserts ok {
  if (!ok) throw Error('Invalid Wanderbook backup')
}

// Keep well-formed keys from newer catalogues, as account sync does.
function key(value: unknown, kind: 'find' | 'page' | 'place') {
  check(typeof value === 'string' && value.length <= 256 && /^[a-z0-9][\w-]*(\/[\w-]+)*(#[\w-]+)?$/i.test(value))
  const [path, id] = value.split('#')
  check(kind === 'page' || !!id === (kind === 'find'))
  const current = (id && moved.get(value)) || lookup(path)?.path || path
  return id ? current + '#' + id : current
}

export async function restoreBackup(progress: Progress, text: string, confirm: (summary: string) => Promise<boolean>) {
  const data = JSON.parse(text)
  check(data?.version === 1 && [data.finds, data.bookmarks, data.parties, data.stickers, data.placed].every(Array.isArray))
  const finds = new Map<string, number>(), positions = new Map<string, Put>()
  for (const entry of data.finds) {
    check(Array.isArray(entry) && entry.length === 2)
    const id = key(entry[0], 'find'), day = entry[1]
    check(Number.isInteger(day) && day >= 0 && day <= 100000)
    finds.set(id, Math.min(day, finds.get(id) ?? day))
  }
  for (const entry of data.placed) {
    check(Array.isArray(entry) && entry.length === 2)
    const at = entry[1]
    check(Array.isArray(at) && at.length === 4 && at.every(Number.isFinite))
    check(at[0] >= 0 && at[0] <= 1 && at[1] >= 0 && at[1] <= 1 && at[3] >= 0)
    positions.set(key(entry[0], 'place'), at as Put)
  }
  const marks = new Set<string>(data.bookmarks.map((s: unknown) => key(s, 'page')))
  const shown = data.parties.map((s: unknown) => key(s, 'place'))
  const stickers = data.stickers.map((s: unknown) => key(s, 'place'))
  const existing = progress.all()
  const added = [...finds.keys()].filter(k => !existing.has(k)).length
  const extra = [...marks].filter(k => !bookmarks.all().has(k)).length
  const space = Math.max(0, MOST_BOOKMARKS - bookmarks.all().size)
  const count = (n: number, label: string) => n + ' ' + label + (n === 1 ? '' : 's')
  const summary = [
    count(added, 'new find') + ' and ' + count(Math.min(space, extra), 'new bookmark') + '.',
    extra > space ? count(extra - space, 'bookmark') + ' will not fit.' : '',
    positions.size ? count(positions.size, 'saved sticker position') + '. Your current positions take priority.' : '',
    'Earlier discovery dates win. Changes sync if signed in.',
  ].filter(Boolean).join(' ')
  if (!await confirm(summary)) return false

  // The account can sync while the confirmation dialog is open.
  const merged = progress.all()
  for (const [id, day] of finds) merged.set(id, Math.min(day, merged.get(id) ?? day))
  bookmarks.replace([...new Set([...bookmarks.all(), ...marks])].slice(0, MOST_BOOKMARKS))
  parties.replace([...new Set([...parties.all(), ...shown])])
  collected.replace([...new Set([...collected.all(), ...stickers])])
  placed.replace({ ...Object.fromEntries(positions), ...placed.all() })
  progress.replace(merged)
  return true
}
