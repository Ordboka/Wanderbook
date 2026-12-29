import { ownName } from '@/core/language'
import type { Place } from '@/core/registry'
import { h } from './dom'

/** The name of a place where it stands by itself: a country has its own, and `name` when pointed at. In a sentence it is just `name`. */
export function called({ info }: Place) {
  const { text, lang } = ownName(info), other = text !== info.name && info.name
  return h('span', { lang, title: other, 'data-read': other }, text)
}
/** The same in the logbook, where there is room for both: “Norge (Norway)”. */
export function calledBoth({ info }: Place) {
  const { text, lang } = ownName(info)
  return h('span', {}, h('span', { lang }, text), text !== info.name && h('span.read', {}, ` (${info.name})`))
}
