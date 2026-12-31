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
/** Västtrafik: a white tag with a corner cut off and a torn edge along a blue foot, on a pale sky with confetti for whoever has travelled it all (https://apps.apple.com/se/app/v%C3%A4sttrafik-to-go/id424903083). The line has the colour of number 10. */
export const vasttrafik = ({ from, to, legs, date }: Print) => {
  const x = (i: number) => 5 + (i * 290) / legs.length
  return sheet('vasttrafik', `${date && art('t-party', times(26, (i) => `<i style="left: ${(i * 37 + 5) % 100}%; top: ${(i * 53 + 7) % 92}%; rotate: ${i * 47}deg; background: ${['#c4188f', '#f2c811', '#0f7fbd', '#19d67c'][i % 4]}"></i>`))}
    <span class="t-tag"><small>Enkelbiljett · Zon A</small><b class="t-where">${from} → ${to}</b>
      <span class="t-trip"><b>10</b>${art('t-line', `<svg viewBox="0 0 300 12">${legs.map((ok, i) => `<path d="M${x(i)} 6H${x(i + 1)}" class="${ok ? 'ok' : ''}"/>`).join('')}${times(legs.length + 1, (i) => `<circle cx="${x(i)}" cy="6" r="4" class="${legs[i] || legs[i - 1] ? 'ok' : ''}"/>`)}</svg>`)}</span></span>
    <span class="t-foot"><b>90</b><small>minuter</small><span class="t-date">${date}</span></span>`)
}
/** SL: a white card on the blue cloth of the seats, a square code, and the stops down a black line (https://apps.apple.com/se/app/sl-reseplanerare-och-biljetter/id918418291). The code says nothing here either. */
export const sl = ({ from, to, legs, date }: Print) => sheet('sl', `${art('t-cloth', `<svg viewBox="0 0 500 112" preserveAspectRatio="xMidYMid slice">${times(30, (i) => { const x = (i % 10) * 56 - 20 + (i > 9 && i < 20 ? 28 : 0), y = Math.floor(i / 10) * 40 - 8; return `<path d="M${x} ${y}l34 ${i % 3 ? 6 : 26} ${i % 2 ? -8 : 12} 30z" fill="${['#2a3a55', '#50617f', '#1f2c44'][i % 3]}"/>` })}</svg>`)}
  <span class="t-white"><span class="t-code"><svg viewBox="0 0 21 21" shape-rendering="crispEdges" aria-hidden="true"><path fill-rule="evenodd" d="${cells}"/></svg></span>
    <span class="t-ends"><b>${from}</b><b>${to}</b></span>${art('t-stops', `<svg viewBox="0 0 16 80"><path d="M8 8V72" stroke-width="4"/>${legs.map((ok, i) => `<path d="M8 ${8 + (i * 64) / legs.length}v${64 / legs.length}" class="${ok ? 'ok' : ''}" stroke-width="4"/>`).join('')}${times(legs.length + 1, (i) => `<circle cx="8" cy="${8 + (i * 64) / legs.length}" r="${i % legs.length ? 2.6 : 5}" class="${legs[i] || legs[i - 1] ? 'ok' : ''}"/>`)}</svg>`)}
    <span class="t-seven">${tram}7</span></span><span class="t-pill"><b>Enkelbiljett</b><span class="t-date">${date}</span></span>`)
/** Skibladner: gold on white with a flourish, like her own letterhead (https://www.skibladner.no/). A puff of steam for every leg. */
export const skibladner = ({ from, to, legs, date }: Print) => sheet('swan', `${art('t-steamer', `<svg viewBox="0 0 190 100"><path d="M4 88q14-7 28 0t28 0 28 0 28 0 28 0 28 0M22 95q14-6 28 0t28 0 28 0 28 0 28 0" class="thin"/><path d="M14 66q-4-8 4-9l138 1 22-6q-8 26-22 28H34q-14-2-20-14z"/><path d="M40 56V44h92v12M32 44h106M96 44v-9h22v9" class="thin"/><path d="M82 44V17h9v27M81 17h11v5H81z"/><path d="M48 44V20M150 57V22M48 20 86 14l64 8 26 30M48 20 16 56" class="thin"/><path d="M16 56V36l-13 3v7l13-3"/><path d="M50 50h4m6 0h4m6 0h4m34 0h4m6 0h4" class="wide"/><circle cx="87" cy="66" r="17" class="wheel"/><circle cx="87" cy="66" r="4"/><path d="M87 49v34M70 66h34M75 54l24 24M75 78l24-24" class="thin light"/>${legs.map((ok, i) => `<g transform="translate(${100 + i * 27} ${13 - i * 2}) scale(${0.8 + i * 0.16})" class="puff${ok ? ' ok' : ''}"><path d="M-9 5a5 5 0 0 1 1-9 7 7 0 0 1 13-1 5 5 0 0 1 3 10z"/></g>`).join('')}</svg>`)}
  <b class="t-name">Skibladner</b>${art('t-scroll', '<svg viewBox="0 0 240 14"><path d="M2 7q30-12 52 0t40 0q-9-8-13 0t10 4h58q14-4 10-4t-13 0q18 7 40 0t52 0"/></svg>')}
  <span class="t-where">${from} – ${to}</span><span class="t-date">${date && `Mjøsa, ${date}`}</span>`)
