// Tickets for the lines inside a town and on a lake. Each looks like the app or the letterhead of whoever runs it.
import './fares-local.css'
import type { Fare } from './lining'
import { h } from './dom'
import { times } from './patterns'

const art = (kind: string, drawing: string) => { const el = h(`span.${kind}`, { 'aria-hidden': 'true' }); el.innerHTML = drawing; return el }
const on = (when: Date) => when.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }).replaceAll('/', '.')
const done = (legs: boolean[]) => legs.filter(Boolean).length
/** Until every leg is travelled: how many are, and the way on. */
const rest = (legs: boolean[]) => h('span.local-rest', {}, h('b', {}, `${done(legs)}/${legs.length}`), h('small', {}, done(legs) ? 'Go on' : 'Start'))
const sheet = (kind: string, { legs, when }: Fare, ...inside: HTMLElement[]) => [h(`span.local.${kind}`, { 'data-new': !when, style: `--done: ${done(legs) / legs.length}` }, ...inside)]
const TRAM = 'M7 4h10q3 0 3 3v9q0 3-3 3l2 2.500h-2.500L15 19H9l-1.500 2.500H5L7 19q-3 0-3-3V7q0-3 3-3zm-.500 3v5h11V7zM8 14.500a1.300 1.300 0 1 0 .01 0zm8 0a1.300 1.300 0 1 0 .01 0zM8 1.500h8V3H8z'
const tram = `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" fill="currentColor" d="${TRAM}"/></svg>`

/** Ruter: a pale green card with a hand that holds up a ticket, and the line as it is drawn in the app, in the blue of the trams (https://apps.apple.com/no/app/ruter/id993620197). */
export const ruter = (f: Fare) => {
  const { voyage: v, legs, when } = f, x = (i: number) => 8 + (i * 284) / legs.length
  return sheet('ruter', f,
    h('small', {}, 'Enkeltbillett'), h('b.t-where', {}, `${v.from} → ${v.to}`),
    art('t-line', `<svg viewBox="0 0 300 16">${legs.map((ok, i) => `<path d="M${x(i)} 8H${x(i + 1)}" class="${ok ? 'ok' : ''}"/>`).join('')}${times(legs.length + 1, (i) => `<circle cx="${x(i)}" cy="8" r="5.500" class="${legs[i] || legs[i - 1] ? 'ok' : ''}"/>`)}</svg>`),
    h('span.t-badge', {}, art('t-icon', tram), '12'),
    art('t-hand', '<svg viewBox="0 0 92 60"><path d="M30 60q2-13 12-19l13-9q5-3 8 0t-1 8l-6 5q12-3 14 2 1 5-6 8-9 4-14 5z" fill="#f3b48f"/><path d="M22 60q3-10 12-13l9 13z" fill="#e23b3b"/><g transform="rotate(-14 60 24)"><path d="M34 10h50v9a4.500 4.500 0 0 0 0 9v9H34v-9a4.500 4.500 0 0 0 0-9z" fill="#1c7a4b"/><path d="M69 12v23" stroke="#d3e9dc" stroke-width="2" stroke-dasharray="3 3"/><path d="M41 19h20M41 26h13" stroke="#7fc79f" stroke-width="3"/></g><path d="M50 36q8-7 12-3t-6 9" fill="#f3b48f"/></svg>'),
    when ? h('span.t-date', {}, `Gyldig ${on(when)}`) : rest(legs))
}
/** Skyss: a white slip with torn edges on black, and a striped bar that grows as you travel (https://apps.apple.com/no/app/skyss-billett/id589500678). */
export const skyss = (f: Fare) => {
  const { voyage: v, legs, when } = f
  return sheet('skyss', f, h('span.t-slip', {},
    h('span.t-top', {}, h('small', {}, 'Sone A'), when ? h('span.t-date', {}, `Gyldig ${on(when)}`) : h('span')),
    h('span.t-bar', {}, h('i'), h('b', {}, `${done(legs)}/${legs.length}`)),
    h('b.t-where', {}, `${v.from} → ${v.to}`), h('small.t-own', {}, 'Bybanen, linje 1')),
  h('span.t-round', {}, art('t-icon', tram), h('b', {}, '1')), ...(when ? [] : [rest(legs)]))
}
const cells = (() => { let s = 7; const next = () => (s = (s * 16807) % 2147483647) / 2147483647, eye = (x: number, y: number) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7); return times(21, (y) => times(21, (x) => (!eye(x, y) && next() > 0.52 ? `M${x} ${y}h1v1h-1z` : ''))) + [[0, 0], [14, 0], [0, 14]].map(([x, y]) => `M${x} ${y}h7v7h-7zm1 1v5h5v-5zm1 1h3v3h-3z`).join('') })()
/** AtB: a wave in pale blue, a row of green dashes over the ticket, one for every leg, and a square code (https://apps.apple.com/no/app/atb/id1502395251). The code says nothing. */
export const atb = (f: Fare) => {
  const { voyage: v, legs, when } = f
  return sheet('atb', f,
    art('t-wave', '<svg viewBox="0 0 500 110" preserveAspectRatio="none"><path d="M0 74q90-44 200-18t300-40v34q-190 60-300 38T0 104z"/></svg>'),
    h('span.t-card', {}, h('span.t-dashes', {}, ...legs.map((ok) => h('i', { 'data-on': ok }))),
      h('small', {}, 'Gråkallbanen'), h('b.t-where', {}, `${v.from} → ${v.to}`),
      h('span.t-chips', {}, h('small', {}, 'Trikk'), h('small', {}, 'Sone A'), ...(when ? [h('small.t-date', {}, on(when))] : [])),
      h('span.t-round', {}, art('t-icon', tram)), when ? art('t-code', `<svg viewBox="0 0 21 21" shape-rendering="crispEdges"><path fill-rule="evenodd" d="${cells}"/></svg>`) : rest(legs)))
}
/** Skibladner: gold on white with a flourish, like her own letterhead (https://www.skibladner.no/). A puff of steam for every leg. */
export const skibladner = (f: Fare) => {
  const { voyage: v, legs, when } = f
  return sheet('swan', f,
    art('t-steamer', `<svg viewBox="0 0 190 100"><path d="M4 88q14-7 28 0t28 0 28 0 28 0 28 0 28 0M22 95q14-6 28 0t28 0 28 0 28 0 28 0" class="thin"/><path d="M14 66q-4-8 4-9l138 1 22-6q-8 26-22 28H34q-14-2-20-14z"/><path d="M40 56V44h92v12M32 44h106M96 44v-9h22v9" class="thin"/><path d="M82 44V17h9v27M81 17h11v5H81z"/><path d="M48 44V20M150 57V22M48 20 86 14l64 8 26 30M48 20 16 56" class="thin"/><path d="M16 56V36l-13 3v7l13-3"/><path d="M50 50h4m6 0h4m6 0h4m34 0h4m6 0h4" class="wide"/><circle cx="87" cy="66" r="17" class="wheel"/><circle cx="87" cy="66" r="4"/><path d="M87 49v34M70 66h34M75 54l24 24M75 78l24-24" class="thin light"/>${legs.map((ok, i) => `<g transform="translate(${100 + i * 27} ${13 - i * 2}) scale(${0.8 + i * 0.16})" class="puff${ok ? ' ok' : ''}"><path d="M-9 5a5 5 0 0 1 1-9 7 7 0 0 1 13-1 5 5 0 0 1 3 10z"/></g>`).join('')}</svg>`),
    h('b.t-name', {}, 'Skibladner'), art('t-scroll', '<svg viewBox="0 0 240 14"><path d="M2 7q30-12 52 0t40 0q-9-8-13 0t10 4h58q14-4 10-4t-13 0q18 7 40 0t52 0"/></svg>'),
    h('span.t-where', {}, `${v.from} – ${v.to}`), when ? h('span.t-date', {}, `Mjøsa, ${on(when)}`) : rest(legs))
}
/** By the id of the voyage. */
export const local: Record<string, (f: Fare) => HTMLElement[]> = { 'tram-oslo': ruter, 'tram-bergen': skyss, 'tram-trondheim': atb, skibladner }
