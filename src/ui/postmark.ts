import { ownName } from '@/core/language'
import { address, type Place } from '@/core/registry'
import { h } from './dom'

let count = 0
/** Where and when, printed across the stamp. */
export function postmark({ info }: Place, when: Date) {
  const own = ownName(info).text, name = own.length > 15 ? own.split(' & ')[0] : own // “Arendal & the white towns” would not be readable
  const el = h('span.mark', { 'aria-hidden': 'true' }), id = `arc${count++}`, date = `${when.getDate()}.${when.getMonth() + 1}.${when.getFullYear()}`
  const waves = [26, 38, 50, 62, 74].map((y) => `M${50 + Math.sqrt(47 * 47 - (y - 50) ** 2)} ${y}q9-7 18 0t18 0t18 0t18 0`).join('')
  el.innerHTML = `<svg viewBox="0 0 170 100"><g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="47" stroke-width="2.4"/><circle cx="50" cy="50" r="30" stroke-width="1.5"/><path stroke-width="2.4" d="${waves}"/><path id="${id}a" stroke="none" d="M16 50a34 34 0 0 1 68 0"/><path id="${id}b" stroke="none" d="M7 50a43 43 0 0 0 86 0"/></g><g fill="currentColor" text-anchor="middle"><text font-size="${Math.min(13.5, 142 / name.length)}"><textPath href="#${id}a" startOffset="50%"></textPath></text><text font-size="10.5"><textPath href="#${id}b" startOffset="50%">${date}</textPath></text></g></svg>`
  el.querySelector('textPath')!.textContent = name.toUpperCase()
  return el
}
/** What it says on the stamps from here: the country, in its own words. */
export const country = (place: Place) => ownName(address(place)[0].info).text
