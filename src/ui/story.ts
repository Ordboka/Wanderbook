// Turns the texts in a location.ts into something to read. Used by the cards and by the logbook.
import type { Topic } from '@/core/types'
import type { Place } from '@/core/registry'
import { calledBoth } from './called'
import { h } from './dom'
import { mentions, named, within } from './mentions'
import { whereabouts } from './whereabouts'

/** A topic belongs to the place that defines it and to everything inside that place. */
export function topic(place: Place | undefined, id: string): Topic | undefined {
  return place && (place.info.topics?.[id] ?? topic(place.parent, id))
}
/** `[Edvard Munch](munch)` in a text: the words, and the topic that explains them. */
export const TERM = /\[([^\]]+)\]\(([a-z0-9]+)\)/g

type Explain = (what: Topic | Place, from: HTMLButtonElement) => void
/** `seen`: the places that have been mentioned so far. Without it their names are only words. */
function paragraphs(place: Place, text: string, explain: Explain, seen?: Set<Place>) {
  const term = (kind: 'button.term' | 'button.term.place', what: Topic | Place, name: string) => { const b: HTMLButtonElement = h(kind, { 'aria-expanded': 'false', onclick: () => explain(what, b) }, name); return b }
  const words = (text: string) => {
    let at = 0
    const all = (seen ? mentions(place, text, seen) : []).flatMap((m) => { const before = text.slice(at, m.at); at = m.at + m.name.length; return [before, term('button.term.place', m.to, m.name)] })
    return [...all, text.slice(at)]
  }
  return text.trim().split(/\n\s*\n/).map((para) => {
    const p = h('p'), clean = para.replace(/\s+/g, ' ').trim()
    let at = 0
    for (const m of clean.matchAll(TERM)) {
      const t = topic(place, m[2])
      p.append(...words(clean.slice(at, m.index)))
      p.append(t ? term('button.term', t, m[1]) : m[1])
      // What explains a place also leads there.
      const same = t && named(place, t.name)
      if (same) seen?.add(same)
      at = m.index + m[0].length
    }
    p.append(...words(clean.slice(at)))
    return p
  })
}
const link = (url: string) => h('a', { href: url, target: '_blank', rel: 'noreferrer' }, `Source: ${new URL(url).hostname.replace(/^(www|en|no)\./, '')}`)

/** Where the name of another place can lead: to the place itself, and in the Wanderbook to its page. */
export interface Ways { go(place: Place): void; page?(place: Place): void }

/** In the Wanderbook everything is there at once, and an explanation is a slip of paper laid on the page, so that the text stays where it is. */
export function story(place: Place, { fact, more, source }: { fact: string; more?: string; source?: string }, { go, page: turn }: Ways) {
  const box = h('div.story'), book = !!turn, seen = new Set<Place>()
  let open: HTMLButtonElement | null = null, aside: HTMLElement | null = null
  const shut = () => { aside?.remove(); open?.setAttribute('aria-expanded', 'false'); open = aside = null }
  const door = (to: Place) => h('div.choices', {}, h('button.go', { onclick: () => go(to) }, 'Go there'), turn && h('button.more', { onclick: () => turn(to) }, 'Turn to its page'))
  const map = (name: string, coords?: [number, number], { across, area }: Pick<Topic, 'across' | 'area'> = {}) => coords && whereabouts(place, { name, coords, across, area })
  const about = (t: Topic) => { const to = named(place, t.name); return [h('b', {}, t.name), t.when && h('small', {}, t.when), ...paragraphs(place, t.text, () => {}).map((p) => { p.querySelectorAll('button').forEach((b) => b.replaceWith(b.textContent!)); return p }), map(t.name, t.coords ?? to?.info.coords, t), t.source && link(t.source), to && door(to)] }
  const sketch = (to: Place) => [h('b', {}, calledBoth(to)), !!within(to) && h('small', {}, within(to)), h('p', {}, to.info.tagline), to.parent?.info.kind !== 'city' && map(to.info.name, to.info.coords, to.info.kind === 'country' ? { across: 1500, area: true } : { across: 260 }), door(to)]
  const explain: Explain = (what, from) => {
    const again = open === from
    shut()
    if (again) return
    open = from
    from.setAttribute('aria-expanded', 'true')
    aside = h('aside.topic', {}, ...('path' in what ? sketch(what) : about(what)))
    const page = book && from.closest<HTMLElement>('.page')
    if (page) {
      const { top, height } = page.getBoundingClientRect()
      // Never on top of the word it explains.
      aside.classList.add('slip', from.getBoundingClientRect().top - top > height / 2 ? 'high' : 'low')
      aside.append(h('button.dismiss', { 'aria-label': 'Close', onclick: () => { shut(); from.focus() } }, '×'))
      page.append(aside)
      return
    }
    from.closest('p')!.after(aside)
    aside.scrollIntoView({ block: 'nearest' })
  }
  box.append(...paragraphs(place, fact, explain, seen))
  if (more && book) box.append(...paragraphs(place, more, explain, seen), ...(source ? [link(source)] : []))
  else if (more) {
    const rest = h('div.rest', { hidden: true }, ...paragraphs(place, more, explain, seen), source && link(source))
    const ask: HTMLButtonElement = h('button.more', { onclick: () => { rest.hidden = false; ask.remove() } }, 'Read more')
    box.append(ask, rest)
  } else if (source) box.append(link(source))
  return box
}
