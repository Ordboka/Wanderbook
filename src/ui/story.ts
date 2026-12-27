// Turns the texts in a location.ts into something to read. Used by the cards and by the logbook.
import type { Topic } from '@/core/types'
import type { Place } from '@/core/registry'
import { h } from './dom'

/** A topic belongs to the place that defines it and to everything inside that place. */
export function topic(place: Place | undefined, id: string): Topic | undefined {
  return place && (place.info.topics?.[id] ?? topic(place.parent, id))
}
/** `[Edvard Munch](munch)` in a text: the words, and the topic that explains them. */
export const TERM = /\[([^\]]+)\]\(([a-z0-9]+)\)/g

function paragraphs(place: Place, text: string, explain: (t: Topic, from: HTMLButtonElement) => void) {
  return text.trim().split(/\n\s*\n/).map((para) => {
    const p = h('p'), clean = para.replace(/\s+/g, ' ').trim()
    let at = 0
    for (const m of clean.matchAll(TERM)) {
      const t = topic(place, m[2])
      p.append(clean.slice(at, m.index))
      if (t) { const b: HTMLButtonElement = h('button.term', { 'aria-expanded': 'false', onclick: () => explain(t, b) }, m[1]); p.append(b) } else p.append(m[1])
      at = m.index + m[0].length
    }
    p.append(clean.slice(at))
    return p
  })
}
const link = (url: string) => h('a', { href: url, target: '_blank', rel: 'noreferrer' }, `Source: ${new URL(url).hostname.replace(/^(www|en|no)\./, '')}`)

export function story(place: Place, { fact, more, source }: { fact: string; more?: string; source?: string }) {
  const box = h('div.story')
  let open: HTMLButtonElement | null = null, aside: HTMLElement | null = null
  const shut = () => { aside?.remove(); open?.setAttribute('aria-expanded', 'false'); open = aside = null }
  const explain = (t: Topic, from: HTMLButtonElement) => {
    const again = open === from
    shut()
    if (again) return
    open = from
    from.setAttribute('aria-expanded', 'true')
    aside = h('aside.topic', {}, h('b', {}, t.name), t.when && h('small', {}, t.when), ...paragraphs(place, t.text, () => {}).map((p) => { p.querySelectorAll('button').forEach((b) => b.replaceWith(b.textContent!)); return p }), t.source && link(t.source))
    from.closest('p')!.after(aside)
    aside.scrollIntoView({ block: 'nearest' })
  }
  box.append(...paragraphs(place, fact, explain))
  if (more) {
    const rest = h('div.rest', { hidden: true }, ...paragraphs(place, more, explain), source && link(source))
    const ask: HTMLButtonElement = h('button.more', { onclick: () => { rest.hidden = false; ask.remove() } }, 'Read more')
    box.append(ask, rest)
  } else if (source) box.append(link(source))
  return box
}
