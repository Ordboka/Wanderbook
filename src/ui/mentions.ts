// Which other places a text talks about, so that their names can be tapped. Nothing is marked in the texts: a new place is found in the old stories by itself.
import { address, overview, places, trail, type Place } from '@/core/registry'

/** These have the name of a place in them, but are something else. */
const OTHERWISE = ['Akershus fortress', 'Akershus castle', 'Bygdøy allé', 'Bodø/Glimt', 'Nordland horse', 'Vestland line', 'Kirkelandet, Innlandet', 'island of Innlandet']

let known: Map<string, Place | undefined> | undefined, pattern: RegExp
function names() {
  if (known) return known
  known = new Map(OTHERWISE.map((name) => [name, undefined]))
  // “Skien & Porsgrunn” goes by either name. A place that has its whole name to itself comes before one that shares it.
  const all = [...places.values()].filter((p) => !overview(p)), parts = (p: Place) => p.info.name.split(/ [&/] /).filter((name) => /^\p{Lu}/u.test(name))
  for (const of of [(p: Place) => [p.info.name], (p: Place) => p.info.also ?? [], parts]) for (const p of all) for (const name of of(p)) if (!known.has(name)) known.set(name, p)
  pattern = new RegExp([...known.keys()].sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|'), 'g')
  return known
}
/** A place around this one is no news, and a neighbourhood goes by its name only in its own town: Tønsberg has a Bryggen too. */
const news = (from: Place, to: Place) => !trail(from).includes(to) && (to.parent?.info.kind !== 'city' || trail(from).includes(to.parent))

/** The place that goes by exactly this name, for somebody who reads about `from`. */
export function named(from: Place, name: string): Place | undefined {
  const to = names().get(name)
  return to && news(from, to) ? to : undefined
}
/** The places in a piece of text, each only the first time. `seen` remembers them from one piece to the next. */
export function mentions(from: Place, text: string, seen = new Set<Place>()) {
  names()
  const letter = /[\p{L}\p{N}-]/u
  return [...text.matchAll(pattern)].flatMap(({ 0: name, index: at }) => {
    const to = named(from, name)
    if (!to || seen.has(to) || letter.test(text[at - 1] ?? '') || letter.test(text[at + name.length] ?? '')) return []
    seen.add(to)
    return [{ at, name, to }]
  })
}
/** “Trøndelag, Norway”: what a place is in. */
export const within = (place: Place) => address(place).slice(0, -1).reverse().map((p) => p.info.name).join(', ')
