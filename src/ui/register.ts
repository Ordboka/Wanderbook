// What is in the index at the back of the Wanderbook, and under which letter. How it looks is in backmatter.ts.
// It never gives a secret away: a secret has no line until it is found, and what a story mentions counts only when that story can be read.
import type { SecretInfo, SightInfo, Topic } from '@/core/types'
import type { Place } from '@/core/registry'
import { ownName } from '@/core/language'
import { TERM, topic } from './story'

/** Two facing pages of the book: a place, or one thing in a place. */
export interface Spread { place?: Place; id?: string; kind?: 'sight' | 'secret' }
/** A page that a line points to. `open` is there from the start: places, and the names of sights. */
export interface Ref { at: number; spread: Spread; open?: boolean }
export interface Line {
  /** “The”, “A” or “An”, which does not count for the order. */
  article: string
  name: string
  /** What it is sorted by, without accents. */
  sort: string
  letter: string
  place?: boolean
  refs: Ref[]
}

/** What many stories are about although no topic explains it. Whole words, in any place. */
const subjects: Record<string, RegExp> = {
  'Beer': /\b(beers?|brewery|breweries)\b/i, 'Bicycles': /\b(bicycles?|cyclists?|cycling)\b/i, 'Cats': /\bcats?\b/i, 'Cheese': /\bcheeses?\b/i, 'Chocolate': /\bchocolates?\b/i,
  'Christmas': /\bChristmas\b/, 'Coffee': /\bcoffee\b/i, 'Cows': /\bcows?\b/i, 'Dogs': /\b(dogs?|husky|huskies)\b/i, 'Dragons': /\bdragons?\b/i, 'Eagles': /\beagles?\b/i,
  'Easter': /\bEaster\b/, 'Elk': /\b(elks?|moose)\b/i, 'Football': /\b(football|footballers?)\b/i, 'Foxes': /\bfox(es)?\b/i, 'Glaciers': /\bglaciers?\b/i, 'Goats': /\bgoats?\b/i,
  'Herring': /\bherrings?\b/i, 'Horses': /\b(horses?|stallions?|mares?)\b/i, 'Ice Age': /\bIce Age\b/i, 'Jazz': /\bjazz\b/i, 'Lighthouses': /\blighthouses?\b/i, 'Midnight sun': /\bmidnight sun\b/i,
  'Midsummer': /\bmidsummer\b/i, 'Northern lights': /\bnorthern lights\b/i, 'Olympic Games': /\bOlympics?\b/, 'Penguins': /\bpenguins?\b/i, 'Polar bears': /\bpolar bears?\b/i, 'Potatoes': /\bpotato(es)?\b/i,
  'Puffins': /\bpuffins?\b/i, 'Reindeer': /\breindeer\b/i, 'Runes': /\b(runes?|runic)\b/i, 'Salmon': /\bsalmon\b/i, 'Saunas': /\bsaunas?\b/i, 'Seals': /\bseals\b/i, 'Sheep': /\b(sheep|lambs?)\b/i,
  'Stave churches': /\bstave church(es)?\b/i, 'Trams': /\btrams?\b/i, 'Trolls': /\btrolls?\b(?! A\b)/i, 'Vikings': /\bVikings?\b/, 'Whales': /\bwhales?\b/i, 'Witches': /\b(witch|witches|witchcraft)\b/i,
  'Wolves': /\b(wolf|wolves)\b/i, 'World Heritage': /\bWorld Heritage\b/,
}

const DATES = /, (about )?\d{3,4}–\d{2,4}$|, born \d{4}$/, RULER = /^(\w+ )?(king|queen|emperor|duke)\b/i
/** As in any index, people are listed under their last name, and kings, queens and saints under their first: “Munch, Edvard” and “Olav, Saint”. */
export function listed({ name, when = '' }: Pick<Topic, 'name' | 'when'>) {
  const title = name.match(/^(King|Queen|Saint|Kaiser) (.+)$/)
  if (title) return `${title[2]}, ${title[1]}`
  const words = name.split(' '), last = words.at(-1)!
  const person = DATES.test(when) && !RULER.test(when) && words.length > 1 && !/^(The|A) |, | of | and /.test(name) && /^\p{Lu}\p{Ll}/u.test(last)
  return person ? `${last}, ${words.slice(0, -1).join(' ')}` : name
}
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[đð]/g, 'd').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

/** Every line there can be, in order, with every page it can point to. */
export function register(spreads: Spread[]): Line[] {
  const lines = new Map<string, Line>()
  const add = (whole: string, ref: Ref, place = false) => {
    const [, article = '', name] = whole.match(/^(?:(The|An|A) )?(.+)$/)!, sort = plain(name), first = sort.charAt(0).toUpperCase()
    let line = lines.get(sort)
    if (!line) lines.set(sort, (line = { article, name, sort, letter: /[A-Z]/.test(first) ? first : '0–9', refs: [] }))
    if (place) Object.assign(line, { place, article, name })
    const same = line.refs.find((r) => r.at === ref.at)
    if (!same) line.refs.push(ref)
    else if (ref.open) same.open = true
  }
  const topics = new Set<Topic>()
  for (const { place } of spreads) for (const t of Object.values(place?.info.topics ?? {})) topics.add(t)
  // A name of one word can be an ordinary word as well, so that one only counts where it is a link.
  const names = [...topics].map((t) => [t, t.name.replace(/^The /, '')] as const).filter(([, name]) => name.includes(' '))
  spreads.forEach((spread, at) => {
    const { place, id, kind } = spread
    if (!place) return
    // “Skien & Porsgrunn” is under both letters, and Norway is under Norge too.
    if (!id) return [place.info.name, ...place.info.name.split(/ [&/] /).slice(1).filter((name) => /^\p{Lu}/u.test(name)), ...ownName(place.info).text.split(' · ')].forEach((name) => add(name, { at, spread, open: true }, true))
    const info: SightInfo | SecretInfo = kind === 'sight' ? place.info.sights![id] : place.info.secrets[id], ref = { at, spread }
    add(info.name, { ...ref, open: kind === 'sight' })
    const text = `${info.fact ?? ''}\n${info.more ?? ''}`, read = `${info.name}\n${text.replace(TERM, '$1')}`.replace(/\s+/g, ' ')
    for (const [, , word] of text.matchAll(TERM)) { const t = topic(place, word); if (t) add(listed(t), ref) }
    for (const [t, name] of names) if (read.includes(name)) add(listed(t), ref)
    for (const [name, what] of Object.entries(subjects)) if (what.test(read)) add(name, ref)
  })
  const number = (l: Line) => l.letter === '0–9'
  return [...lines.values()].sort((a, b) => +number(b) - +number(a) || a.sort.localeCompare(b.sort, 'en', { numeric: true }))
}
/** The lines that somebody with these finds gets to see. */
export const visible = (lines: Line[], found: (s: Spread) => boolean) => lines.flatMap((l) => { const refs = l.refs.filter((r) => r.open || found(r.spread)); return refs.length ? [{ ...l, refs }] : [] })
