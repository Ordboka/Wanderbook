// Tickets for the lines inside a town and on a lake. Each looks like the app or the letterhead of whoever runs it. No logos.
import './fares-local.css'
import type { Print } from './fares'
import { times } from './patterns'

const art = (kind: string, drawing: string) => `<span class="${kind}" aria-hidden="true">${drawing}</span>`
const sheet = (kind: string, inside: string) => `<span class="local ${kind}">${inside}</span>`
const TRAM = 'M7 4h10q3 0 3 3v9q0 3-3 3l2 2.500h-2.500L15 19H9l-1.500 2.500H5L7 19q-3 0-3-3V7q0-3 3-3zm-.500 3v5h11V7zM8 14.500a1.300 1.300 0 1 0 .01 0zm8 0a1.300 1.300 0 1 0 .01 0zM8 1.500h8V3H8z'
const tram = art('t-icon', `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" fill="currentColor" d="${TRAM}"/></svg>`)

/** Ruter: a pale green card with a hand that holds up a ticket, and the line as it is drawn in the app, in the blue of the trams (https://apps.apple.com/no/app/ruter/id993620197). */
export const ruter = ({ from, to, legs, date }: Print) => {
  const x = (i: number) => 8 + (i * 284) / legs.length
  return sheet('ruter', `<small>Enkeltbillett</small><b class="t-where">${from} → ${to}</b>
    ${art('t-line', `<svg viewBox="0 0 300 16">${legs.map((ok, i) => `<path d="M${x(i)} 8H${x(i + 1)}" class="${ok ? 'ok' : ''}"/>`).join('')}${times(legs.length + 1, (i) => `<circle cx="${x(i)}" cy="8" r="5.500" class="${legs[i] || legs[i - 1] ? 'ok' : ''}"/>`)}</svg>`)}
    <span class="t-badge">${tram}12</span>${art('t-hand', '<svg viewBox="0 0 92 60"><path d="M30 60q2-13 12-19l13-9q5-3 8 0t-1 8l-6 5q12-3 14 2 1 5-6 8-9 4-14 5z" fill="#f3b48f"/><path d="M22 60q3-10 12-13l9 13z" fill="#e23b3b"/><g transform="rotate(-14 60 24)"><path d="M34 10h50v9a4.500 4.500 0 0 0 0 9v9H34v-9a4.500 4.500 0 0 0 0-9z" fill="#1c7a4b"/><path d="M69 12v23" stroke="#d3e9dc" stroke-width="2" stroke-dasharray="3 3"/><path d="M41 19h20M41 26h13" stroke="#7fc79f" stroke-width="3"/></g><path d="M50 36q8-7 12-3t-6 9" fill="#f3b48f"/></svg>')}<span class="t-date">${date && `Gyldig ${date}`}</span>`)
}
/** Skyss: a white slip with torn edges on black, and a striped bar that grows as you travel (https://apps.apple.com/no/app/skyss-billett/id589500678). */
export const skyss = ({ from, to, legs, date }: Print) => {
  const done = legs.filter(Boolean).length
  return sheet('skyss', `<span class="t-slip"><span class="t-top"><small>Sone A</small><span class="t-date">${date && `Gyldig ${date}`}</span></span>
    <span class="t-bar"><i style="--done: ${done / legs.length}"></i><b>${done}/${legs.length}</b></span><b class="t-where">${from} → ${to}</b><small class="t-own">Bybanen, linje 1</small></span>
    <span class="t-round">${tram}<b>1</b></span>`)
}
const cells = (() => { let s = 7; const next = () => (s = (s * 16807) % 2147483647) / 2147483647, eye = (x: number, y: number) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7); return times(21, (y) => times(21, (x) => (!eye(x, y) && next() > 0.52 ? `M${x} ${y}h1v1h-1z` : ''))) + [[0, 0], [14, 0], [0, 14]].map(([x, y]) => `M${x} ${y}h7v7h-7zm1 1v5h5v-5zm1 1h3v3h-3z`).join('') })()
/** AtB: a wave in pale blue, a row of green dashes over the ticket, one for every leg, and a square code (https://apps.apple.com/no/app/atb/id1502395251). The code says nothing. */
export const atb = ({ from, to, marks, date }: Print) => sheet('atb', `${art('t-wave', '<svg viewBox="0 0 500 110" preserveAspectRatio="none"><path d="M0 74q90-44 200-18t300-40v34q-190 60-300 38T0 104z"/></svg>')}
  <span class="t-card"><span class="t-dashes">${marks}</span><small>Gråkallbanen</small><b class="t-where">${from} → ${to}</b>
    <span class="t-chips"><small>Trikk</small><small>Sone A</small>${date && `<small class="t-date">${date}</small>`}</span>
    <span class="t-round">${tram}</span>${date && art('t-code', `<svg viewBox="0 0 21 21" shape-rendering="crispEdges"><path fill-rule="evenodd" d="${cells}"/></svg>`)}</span>`)
/** Skibladner: gold on white with a flourish, like her own letterhead (https://www.skibladner.no/). A puff of steam for every leg. */
export const skibladner = ({ from, to, legs, date }: Print) => sheet('swan', `${art('t-steamer', `<svg viewBox="0 0 190 100"><path d="M4 88q14-7 28 0t28 0 28 0 28 0 28 0 28 0M22 95q14-6 28 0t28 0 28 0 28 0 28 0" class="thin"/><path d="M14 66q-4-8 4-9l138 1 22-6q-8 26-22 28H34q-14-2-20-14z"/><path d="M40 56V44h92v12M32 44h106M96 44v-9h22v9" class="thin"/><path d="M82 44V17h9v27M81 17h11v5H81z"/><path d="M48 44V20M150 57V22M48 20 86 14l64 8 26 30M48 20 16 56" class="thin"/><path d="M16 56V36l-13 3v7l13-3"/><path d="M50 50h4m6 0h4m6 0h4m34 0h4m6 0h4" class="wide"/><circle cx="87" cy="66" r="17" class="wheel"/><circle cx="87" cy="66" r="4"/><path d="M87 49v34M70 66h34M75 54l24 24M75 78l24-24" class="thin light"/>${legs.map((ok, i) => `<g transform="translate(${100 + i * 27} ${13 - i * 2}) scale(${0.8 + i * 0.16})" class="puff${ok ? ' ok' : ''}"><path d="M-9 5a5 5 0 0 1 1-9 7 7 0 0 1 13-1 5 5 0 0 1 3 10z"/></g>`).join('')}</svg>`)}
  <b class="t-name">Skibladner</b>${art('t-scroll', '<svg viewBox="0 0 240 14"><path d="M2 7q30-12 52 0t40 0q-9-8-13 0t10 4h58q14-4 10-4t-13 0q18 7 40 0t52 0"/></svg>')}
  <span class="t-where">${from} – ${to}</span><span class="t-date">${date && `Mjøsa, ${date}`}</span>`)
/** Line 1 in Oslo: a winter evening, in the orange of the metro. The line climbs the hill from stop to stop, and somebody has taken the sledge down. */
export const hill = ({ from, to, legs, date }: Print) => {
  const P = [[40, 100], [214, 86], [330, 70], [456, 34]], on = legs.concat(false)
  return sheet('hill', `${art('t-back', `<svg viewBox="0 0 500 112" preserveAspectRatio="none"><path d="M0 102q120-4 214-16t116-16 170-50v94H0z" fill="#f4f8fc"/><path d="M0 110q150-4 270-18t230-46v66H0z" fill="#d9e6f2"/></svg>`)}
    ${art('t-back', `<svg viewBox="0 0 500 112" preserveAspectRatio="xMaxYMax slice">${times(22, (i) => `<circle cx="${345 + ((i * i * 31 + i * 17) % 155)}" cy="${(i * i * 13 + i * 29 + 6) % 44}" r="${1 + (i % 3) * 0.5}" fill="#fff" opacity=".8"/>`)}${times(13, (i) => { const x = 236 + i * 21, y = 98 - (x - 236) * 0.19 + (i % 3) * 7, h = 17 + (i % 4) * 4; return `<path d="M${x} ${y - h}l${h * 0.36} ${h}h${-h * 0.72}z" fill="${i % 2 ? '#1f5a4c' : '#2b6d5b'}"/><path d="M${x} ${y - h}l${h * 0.15} ${h * 0.42}h${-h * 0.3}z" fill="#fff"/>` })}
      ${legs.map((ok, i) => `<path d="M${P[i].join(' ')}L${P[i + 1].join(' ')}" class="way${ok ? ' ok' : ''}"/>`).join('')}${P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.500" class="stop${on[i] || on[i - 1] ? ' ok' : ''}"/>`).join('')}
      <g transform="translate(150 104) rotate(-6)"><path d="M-15 4h30q5 0 5-5M-10 4v-5M8 4v-5M-14-1h26" fill="none" stroke="#7a4a26" stroke-width="2.400"/><path d="M-6-2q0-11 7-11t6 11z" fill="#d8342c"/><circle cx="1" cy="-16" r="4" fill="#f3c79f"/><path d="M-4-17q5-8 10 0z" fill="#2456a8"/><path d="M5-19q8-3 13 1" stroke="#f2c23a" stroke-width="2.600" fill="none"/></g></svg>`)}
    <span class="t-one">1</span><small>T-bane · Enkeltbillett</small><b class="t-where">${from} <span>→ ${to}</span></b><span class="t-date">${date && `Gyldig ${date}`}</span>`)
}
