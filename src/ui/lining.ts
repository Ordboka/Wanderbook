// The insides of the trunk: the lid with pictures behind ribbons, the title page, the last page, and the bottom with everything packed.
import { ownName } from '@/core/language'
import { bound, type Passage, type Place } from '@/core/registry'
import { arrives, clock, leaves, type Voyage } from '@/core/voyage'
import { narrow } from './book'
import { h } from './dom'
import { local } from './fares-local'
import { knit, noise, rose, small, svg, times } from './patterns'
import { CREAM, GREEN, INK, RED, c, e, fir, l, move, p, peak, r, word } from './stickers/kit'

/** Fills its box, and loses the edges when that has another shape. `side` keeps the bottom (`YMax`) or the middle. */
const fill = (w: number, h: number, body: string, side = 'YMid') => `<svg class="fill" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMid${side} slice" aria-hidden="true">${body}</svg>`
const put = (kind: string, drawing: string) => { const el = h(`div.${kind}`, { 'aria-hidden': 'true' }); el.innerHTML = drawing; return el }

// ---- The lid
const card = (body: string) => `<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`
// From all over: standing on (x, foot), `k` times as large.
const palm = (x: number, foot: number, k: number) => move(x, foot, k, l('M0 0q-3-16 4-32', '#8a5a2b', 3) + p('M4-32q-14-10-22 4 12-6 22-4zM4-32q-6-14-20-10 12 2 20 10zM4-32q4-14 18-10-12 2-18 10zM4-32q14-8 22 6-12-8-22-6zM4-32q10 2 12 16-8-10-12-16z', GREEN) + c(2, -30, 2, '#6b3d1e') + c(6, -30, 2, '#6b3d1e'))
const camel = (x: number, foot: number, k: number) => move(x, foot, k, p('M-11-8q0-6 5-6 2-6 6 0 3-6 6-1 3 1 4 5l4-9q1-3 5-2l3 2-4 1-5 13q-2 3-6 2l1 7h-2l-1-7h-9l-1 7h-2z', '#7a4a1c'))
const pagoda = (x: number, foot: number, k: number) => move(x, foot, k, times(4, (i) => { const w = 34 - i * 6, y = -i * 13; return r(-w * 0.3, y - 10, w * 0.6, 10, '#c9493a') + r(-w * 0.12, y - 7, w * 0.24, 7, '#f7e2a0') + p(`M${-w / 2 - 3} ${y - 8}q${w * 0.3}-1 ${w * 0.36}-7h${w * 0.28 + 6}q${w * 0.06} 6 ${w * 0.36} 7z`, '#33464f') }) + l('M0-52v-9', '#c9973c', 2))
const balloon = (x: number, y: number, k: number) => move(x, y, k, p('M0-34c22 0 28 26 14 42L6 20H-6l-8-12c-14-16-8-42 14-42z', RED) + p('M0-34c10 0 13 26 7 42L3 20h-6L-7 8c-6-16-3-42 7-42z', '#f7e2a0') + p('M0-34c3 0 4 26 2 42L1 20h-2L-2 8c-2-16-1-42 2-42z', '#1f5d86') + l('M-6 20l2 8M6 20l-2 8', INK, 1) + r(-5, 28, 10, 7, '#8b5530', 'rx="1.500"'))
/** What hangs there until there are pictures of your own. */
const postcards: [string, string][] = [
  ['Beach day', card(r(0, 0, 100, 80, '#8fd3dc') + c(74, 20, 9, '#fff0c0') + r(0, 42, 100, 40, '#2a8fa0') + p('M0 60q30-16 64-6t36 10v16H0z', '#f0d9a0') + palm(28, 60, 1) + p('M66 42l10-20v20zM78 42V26l8 16zM62 44h28l-5 5H67z', '#fffdf5'))],
  ['A bit dry', card(r(0, 0, 100, 80, '#f6c56f') + c(24, 20, 9, '#fff0c0') + p('M40 54L62 22l22 32z', '#d99a4a') + p('M62 22l22 32H70z', '#b87a35') + p('M16 54l14-20 14 20z', '#d99a4a') + p('M30 34l14 20h-9z', '#b87a35') + p('M0 54q26-10 52 0t48-2v30H0z', '#e8b45e') + p('M0 68q40-14 100-2v16H0z', '#d99a4a') + camel(66, 66, 1))],
  ['Up far too late', card(r(0, 0, 100, 80, '#27305e') + c(78, 16, 7, '#fdf0c4') + [[4, 30, 14], [20, 44, 12], [34, 26, 16], [52, 52, 11], [65, 34, 15], [82, 42, 14]].map(([x, tall, wide], i) => r(x, 66 - tall, wide, tall, i % 2 ? '#141a3a' : '#1b2350') + times(Math.floor(tall / 8), (k) => r(x + 3, 70 - tall + k * 8, 2.5, 3, (i + k) % 3 ? '#ffd86b' : '#3b4680') + r(x + wide - 5.5, 70 - tall + k * 8, 2.5, 3, (i * 2 + k) % 3 ? '#3b4680' : '#ffd86b'))).join('') + l('M57.500 14V6', '#141a3a', 1.5) + r(0, 66, 100, 14, '#3b4680') + l('M8 72h18M40 70h14M64 74h22', '#ffd86b', 1.2))],
  ['The bus came!', card(r(0, 0, 100, 80, '#dce8d8') + peak(28, 56, 60, 40, '#6d8f8b') + peak(74, 56, 56, 30, '#87a59c') + r(0, 54, 100, 30, '#84a05e') + p('M0 66h100v9H0z', '#6b6660') + r(26, 46, 48, 22, RED, 'rx="4"') + r(30, 50, 40, 8, '#dff0f5') + c(37, 69, 4.5, INK) + c(63, 69, 4.5, INK))],
  ['Tea for two', card(r(0, 0, 100, 80, '#f6d3cd') + c(26, 24, 11, RED) + p('M0 62q26-26 50-14t50-6v40H0z', '#9bb58e') + pagoda(64, 66, 1) + l('M0 12q18 2 34 14M16 16q4-6 12-8', '#6b3d1e', 2) + [[8, 11], [17, 17], [26, 9], [27, 22], [35, 27], [20, 8], [12, 18]].map(([x, y]) => c(x, y, 3.2, '#e88fa0')).join('') + p('M0 70q50-8 100 0v12H0z', '#7f9d64'))],
]
/** Where they hang: the middle in hundredths of the lid, and the turn. */
const hooks = [[23, 16, -6], [77, 15, 5], [50, 38, -2], [22, 58, 5], [78, 58.500, -6]]
export interface Snap { name: string; picture: () => Promise<string | null | undefined>; open: () => void }
/** The inside of the lid: ribbons over a cloth, and the newest pictures. `snaps` may be more than fit, for some have no picture. */
export function lid(snaps: Snap[]) {
  const frames = hooks.map(([x, y, turn], i) => {
    const el = h('button.snap', { style: `left:${x}%;top:${y}%;rotate:${turn}deg`, tabindex: '-1', disabled: true })
    el.innerHTML = `${postcards[i][1]}<span>${postcards[i][0]}</span>`
    return el
  })
  void (async () => {
    const mine: (Snap & { src: string })[] = []
    for (let i = 0; i < snaps.length && mine.length < frames.length; i += 40) {
      const some = await Promise.all(snaps.slice(i, i + 40).map(async (s) => ({ ...s, src: await s.picture() })))
      mine.push(...some.filter((s): s is Snap & { src: string } => !!s.src))
    }
    mine.length = Math.min(mine.length, frames.length)
    mine.forEach((s, i) => { const el = h('button.snap', { style: frames[i].getAttribute('style')!, title: s.name, 'aria-label': s.name, onclick: s.open }, h('img', { src: s.src, alt: '' }), h('span', {}, s.name)); frames[i].replaceWith(el) })
  })()
  const ribbons = `<svg class="ribbons" aria-hidden="true"><defs><pattern id="lid-ribbon" width="190" height="190" patternUnits="userSpaceOnUse"><g fill="none"><path d="M-10-10l210 210M-10 200L200-10" stroke="#0003" stroke-width="12" transform="translate(1.500 3)"/><path d="M-10-10l210 210M-10 200L200-10" stroke="#f1dfb8" stroke-width="9"/><path d="M-10-10l210 210M-10 200L200-10" stroke="#a9493a" stroke-width="1.500"/></g>${[[95, 95], [0, 0], [190, 0], [0, 190], [190, 190]].map(([x, y]) => c(x + 0.5, y + 1.5, 8, '#0004') + c(x, y, 7.5, '#d3a549') + c(x - 1.5, y - 2, 3.5, '#f7e2a0')).join('')}</pattern></defs><rect width="100%" height="100%" fill="url(#lid-ribbon)"/></svg>`
  const pocket = put('pocket', fill(550, 220, `
    <g transform="translate(120 70) rotate(-9)">${r(-62, -58, 124, 160, '#7a2433', 'rx="7"')}${r(-56, -52, 112, 150, 'none', 'rx="4" stroke="#e2b95c" stroke-width="1.500"')}${word('PASSPORT', 0, -30, 16, '#e2b95c', 'letter-spacing="2"')}${c(0, 2, 17, 'none', 'stroke="#e2b95c" stroke-width="2"')}</g>
    <g transform="translate(268 62) rotate(4)">${r(-66, -46, 132, 150, '#e9e2c8')}${p('M-66-46h33v150h-33zM0-46h33v150H0z', '#d6cfae')}${l('M-60-20q30 20 50-4t66 10M-60 8q40-16 70 2t50-6', '#7fa3a0', 3)}${l('M-52-34L-20-8 10-24 50 6', RED, 2.5, 'stroke-dasharray="5 5"')}</g>
    <g transform="translate(424 66) rotate(12)">${r(-46, -56, 92, 180, '#d9e7df', 'rx="5"')}${l('M-46-24h92', GREEN, 3, 'stroke-dasharray="1 7"')}${word('BOARDING', 0, -34, 15, GREEN)}${word('WINDOW', 0, -6, 14, GREEN)}${word('SEAT', 0, 9, 14, GREEN)}</g>
    <path d="M0 74q275 42 550 0v160H0z" fill="#8c3c30"/><path d="M0 74q275 42 550 0v22q-275 42-550 0z" fill="#6d2c23"/><path d="M0 101q275 42 550 0" fill="none" stroke="#e9c9a0" stroke-width="1.800" stroke-dasharray="7 5"/>${word('CONTENTS MAY HAVE SHIFTED', 275, 172, 16, '#e9c9a0', 'letter-spacing="3"')}`, 'YMax'))
  const el = h('div.lid', {}, h('i.cotton'), ...frames, pocket)
  el.firstElementChild!.insertAdjacentHTML('afterend', ribbons)
  return el
}

// ---- The title page
/** The trail, from the corner of the page to the top of the mountain. */
const trail = [[52, 284], [96, 266], [150, 274], [225, 250], [300, 262], [372, 240], [446, 226], [488, 200], [452, 174], [482, 146], [446, 120], [464, 92], [446, 60]]
const smooth = (at: number[][]) => at.slice(1, -1).reduce((d, [x, y], i) => `${d}Q${x} ${y} ${(x + at[i + 2][0]) / 2} ${(y + at[i + 2][1]) / 2}`, `M${at[0]}`) + `L${at.at(-1)}`
/** A landscape at the foot of the title page, with somebody on the way up. `share` is how far they are. */
export const journey = (share: number) => {
  const at = share * (trail.length - 1), i = Math.min(trail.length - 2, Math.floor(at)), k = at - i, x = trail[i][0] + (trail[i + 1][0] - trail[i][0]) * k, y = trail[i][1] + (trail[i + 1][1] - trail[i][1]) * k
  const size = 1.15 - 0.5 * share
  return put('scenery', fill(550, 330, `
    <g transform="translate(0 6)">${c(196, 128, 44, '#f0b562')}${c(196, 128, 58, 'none', 'stroke="#f0b562" stroke-width="2" stroke-dasharray="3 9"')}
    <g class="drift">${p('M160 66q4-14 18-11 7-12 21-5 12-4 16 9 12 0 11 7z', '#fffaee')}${p('M320 60q3-11 14-9 7-9 17-3 11-2 13 7 9 1 8 5z', '#fffaee')}</g>
    ${p('M0 196q60-30 120-22t110-6 130 2 190-12v60H0z', '#d5d3b4')}
    ${p('M196 206l42-56 42 56z', '#e0b566')}${p('M238 150l42 56h-24z', '#c1924a')}${p('M172 206l24-32 24 32z', '#e0b566')}${p('M196 174l24 32h-14z', '#c1924a')}
    <g fill="#8fa5a0"><path d="M286 206v-38h12v38zM301 206v-58h13v58zM318 206v-30h16v30zM338 206v-46l6-10 6 10v46zM354 206v-24h14v24z"/></g>${p('M307 148v-13', '#0000', 'style="stroke:#8fa5a0;stroke-width:2"')}
    ${peak(446, 236, 300, 178, '#5b8580')}${p('M446 58l20 78 36 46 36 54h-76z', '#1f4a4e', 'opacity=".18"')}
    ${balloon(96, 96, 1.15)}
    ${p('M0 204h550v60H0z', '#7fbfc4')}${l('M30 222h40M120 232h56M236 220h34M330 236h40M190 214h20', '#e4f0ea', 2)}
    ${p('M262 214q50-16 110-8 30 6 60-2v36H290z', '#e8cf94')}${pagoda(350, 214, 0.86)}${camel(300, 214, 0.9)}
    ${p('M388 236q40-32 90-36 40-6 72-20v70H380z', '#7f9d64')}
    <g class="ferry">${p('M176 219V178q26 10 30 38zM172 219v-34q-16 12-18 32z', '#fffdf5')}${p('M150 221h62l-9 12h-44z', '#8b5530')}</g>
    ${p('M0 224q50-14 100 4t60 22L0 262z', '#f0d9a0')}${palm(30, 236, 1.25)}${palm(58, 242, 0.95)}${p('M84 240l9-13 9 13z', RED)}${l('M93 240v-13', INK, 1.5)}
    ${p('M0 252q90-26 200-6t210-12q80-10 140 6v110H0z', '#a9bb7c')}${p('M0 284q130-24 290-4t260-12v80H0z', '#c6cd96')}
    ${fir(516, 262, 46)}${fir(536, 270, 36, '#3f7f5c')}${move(312, 294, 1, `${p('M-9 0l3-30H6L9 0z', '#fffaee')}${p('M-7-30Q0-40 7-30z', RED)}${r(-2.5, -9, 5, 9, '#6b3d1e')}<g class="sails">${times(4, (i) => `<g transform="translate(0 -30) rotate(${i * 90 + 20})">${l('M0 0V-24', '#6b3d1e', 1.5)}${r(0, -24, 6, 18, '#f7e2a0')}</g>`)}</g>`)}
    <path d="${smooth(trail)}" fill="none" stroke="#fffaee" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="${smooth(trail)}" fill="none" stroke="${RED}" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="1 7"/>
    ${l('M446 60V32', INK, 2)}<path class="flag" d="M447 32h26l-7 6 7 7h-26z" fill="${RED}"/>
    ${move(x, y, size, `${e(0, 1, 9, 2.5, '#0003')}${l('M-1-10L-5 0M1-10L5 0', INK, 3)}${p('M-6-25q6-5 12 0l1 16H-7z', RED)}${r(-12, -25, 7, 13, '#6b3d1e', 'rx="2.500"')}${c(0.5, -30, 4.600, '#f1c9a0')}${p('M-5-31q5-8 11-1l3 1h-14z', '#1f5d86')}${l('M5-21l6 6M11-22v22', '#6b3d1e', 1.8)}`)}</g>`, 'YMax'))
}
const bars = (() => { let x = 0, s = 9; const next = (a: number, b: number) => { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a) }; return times(14, () => { const w = next(1, 4), d = `M${x.toFixed(1)} 0h${w.toFixed(1)}v32h-${w.toFixed(1)}z`; x += w + next(1.5, 4); return d }) })()
/** A ticket, with a hole punched for every tenth of the way. */
export const ticket = (share: number) => put('ticket', `<svg viewBox="0 0 420 190"><path d="M14 8h392a8 8 0 0 0 8 8v158a8 8 0 0 0-8 8H14a8 8 0 0 0-8-8V16a8 8 0 0 0 8-8z" fill="#f2c879"/><path d="M20 16h380v158H20z" fill="none" stroke="#7a4a1c" stroke-width="1.500"/><path d="M304 16v158" stroke="#7a4a1c" stroke-width="2" stroke-dasharray="2 6"/>
  ${word('ROUND TRIP', 162, 46, 23, '#7a2a1c', 'letter-spacing="4"')}${word('Valid everywhere on the map', 162, 68, 14.5, '#5b3a1a')}
  <path d="M52 101h220" stroke="#5b3a1a" stroke-width="2"/>${times(11, (i) => `<circle cx="${52 + i * 22}" cy="101" r="8" fill="${i <= Math.floor(share * 10) ? '#fffaee' : '#f2c879'}" stroke="#5b3a1a" stroke-width="1.800"/>${i <= Math.floor(share * 10) ? `<path d="M${46 + i * 22} 97a8 8 0 0 1 12 0" fill="none" stroke="#0003" stroke-width="2.500"/>` : ''}`)}
  ${word('START', 54, 129, 12.5, '#5b3a1a')}${word('ALL OF IT', 260, 129, 12.5, '#5b3a1a')}${word('Punched as you go', 162, 157, 14.5, '#5b3a1a')}
  ${word(`${Math.floor(share * 100)}%`, 352, 88, share === 1 ? 31 : 38, '#7a2a1c')}${word('SEEN', 352, 109, 15, '#5b3a1a', 'letter-spacing="3"')}<path transform="translate(320 126)" d="${bars}" fill="#3a2714"/></svg>`)

// ---- The tickets
/** What is printed on them, in the language of the country. Those that cross a border have it in English. */
const PRINT: Record<string, { single: string; stock: string; ship: string; from: string; to: string; leaves: string; arrives: string; date: string; tongue: string }> = {
  norway: { single: 'Enkeltbillett', stock: '2. klasse', ship: 'Boardingkort', from: 'Fra', to: 'Til', leaves: 'Avgang', arrives: 'Ankomst', date: 'Dato', tongue: 'nb' },
  sweden: { single: 'Enkel biljett', stock: '2 klass', ship: 'Boardingkort', from: 'Från', to: 'Till', leaves: 'Avgång', arrives: 'Ankomst', date: 'Datum', tongue: 'sv' },
}
const ABROAD = { single: 'Single ticket', stock: '2nd class', ship: 'Boarding card', from: 'From', to: 'To', leaves: 'Departure', arrives: 'Arrival', date: 'Date', tongue: 'en' }
/** `n`: it was the first, second, … ticket of them all. */
export interface Fare { voyage: Voyage; land: Place; legs: boolean[]; when?: Date; n: number; says: string; go(): void }
const holes = (legs: boolean[]) => h('span.holes', {}, ...legs.map((on) => h('i', { 'data-on': on })))
/** How many legs are done, and the way on. */
const rest = (legs: boolean[]) => { const n = legs.filter(Boolean).length; return [h('b', {}, `${n}/${legs.length}`), h('small', {}, n ? 'Go on' : 'Start')] }
const hoursOf = (v: Voyage) => { const out = leaves(v.stops[0]), there = arrives(v.stops.at(-1)!), nights = Math.floor(there / 24) - Math.floor(out / 24); return [clock(out), clock(there) + (nights ? ` +${nights}` : '')] }
const button = (kind: string, { land, when, says, go }: Fare, ...inside: Node[]) => h(`button.fare.${kind}`, { 'data-land': land.path, 'data-earned': !!when, 'aria-label': says, title: says, onclick: go }, ...inside)

/** For a train: a small card with the date pressed into the top and a number at the bottom, as they were in Norway until 1995 (https://njk.no/billetter-krb). A hole for every leg. Until all of them are done it is only the outline. */
export function edmondson(f: Fare) {
  const { voyage: v, when, legs } = f, t = PRINT[f.land.path] ?? ABROAD
  return button('edmondson', f,
    h('time', {}, when ? `${when.getDate()} ${when.toLocaleDateString(t.tongue, { month: 'short' }).slice(0, 3)} ${when.getFullYear()}`.toUpperCase() : ''),
    h('small', {}, v.own ?? 'International'), h('em', {}, t.single), h('span.from', {}, v.from), h('b', {}, v.to), h('small.via', {}, v.through ? `via ${v.through}` : ''), h('span.at', {}, hoursOf(v).join(' – ')), h('small', {}, t.stock), holes(legs),
    when ? h('span.number', {}, String(f.n).padStart(5, '0')) : h('span.rest', {}, ...rest(legs)))
}
/** For a ship: a sheet, and a stub to tear off. */
export function boarding(f: Fare) {
  const own = local[f.voyage.id]
  if (own) return button('own', f, ...own(f))
  const { voyage: v, when, legs } = f, t = PRINT[f.land.path] ?? ABROAD, [out, there] = hoursOf(v)
  const field = (name: string, value: string) => h('span', {}, h('small', {}, name), h('b', {}, value)), stub = h('span.stub', {})
  if (when) stub.innerHTML = `<svg viewBox="0 0 32 74" preserveAspectRatio="none" aria-hidden="true"><path transform="matrix(0 1 1 0 0 0)" d="${bars}"/></svg>`
  else stub.append(...rest(legs))
  return button('pass', f,
    h('span.sheet', {},
      h('span.top', {}, h('i.vessel'), h('b', {}, t.ship), h('small', {}, v.name)),
      h('span.route', {}, field(t.from, v.from), h('i', {}, '→'), field(t.to, v.to)),
      h('span.when', {}, field(t.leaves, out), field(t.arrives, there), ...(when ? [field(t.date, when.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }).replaceAll('/', '.'))] : []), holes(legs))),
    stub)
}

// ---- The last page
const LONG = 13, SAYS = 8, ROWS = 6
/** Letters on small plates that turn, as on an old railway station. */
const flaps = (text: string, x: number, colour: string, from: number) => [...text].map((s, i) => `<g transform="translate(${x + i * 21} 0)"><rect width="19" height="28" rx="2.500" fill="#2c3136"/><rect width="19" height="14" rx="2.500" fill="#383e44"/><g class="flap" style="animation-delay:${from + i * 26}ms">${s === ' ' ? '' : word(s, 9.5, 21.5, 20, colour)}</g><path d="M0 14h19" stroke="#101316" stroke-width="1.300"/></g>`).join('')
const line = (name: string, says: string, colour: string, n: number) => {
  const short = name.replace(/^The /, '').toUpperCase()
  return `<svg viewBox="0 0 ${(LONG + SAYS) * 21 + 10} 28" aria-hidden="true">${flaps((short.length > LONG ? `${short.slice(0, LONG - 1).trimEnd()}.` : short).padEnd(LONG), 0, '#f6e9c6', 80 + n * 110)}${flaps(says.padStart(SAYS), LONG * 21 + 12, colour, 80 + n * 110 + LONG * 26)}</svg>`
}
/** The places that are nearest to complete, as departures. The ships and trains are real ones: those can be boarded. */
export function departures(near: { place: Place; left: number }[], go: (place: Place) => void, journeys: Passage[], board: (p: Passage) => void) {
  // One board for every station where a journey begins, those with the most journeys first. It opens in Bergen, where it all began.
  const from = (p: Passage) => p.voyage.stops[p.stop], boards = new Map<string, Passage[]>()
  for (const p of journeys) boards.set(from(p).port, [...(boards.get(from(p).port) ?? []), p])
  const stations = [...boards].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
  let at = Math.max(0, stations.findIndex(([port]) => port === 'Bergen'))
  const now = new Date(), hand = (part: number, long: number, w: number) => `<path d="M0 0V${-long}" transform="rotate(${part * 360})" stroke="#16191c" stroke-width="${w}" stroke-linecap="round"/>`
  const row = (html: string, name?: string, open?: () => void) => { const el = open ? h('button', { 'aria-label': name, title: name, onclick: open }) : h('div', { role: 'img', 'aria-label': name }); el.innerHTML = html; return h('li', {}, el) }
  const where = h('span', { 'aria-live': 'polite' }), turn = (way: number, sign: string, name: string) => h('button', { 'aria-label': name, title: name, onclick: () => { at = (at + way + stations.length) % stations.length; draw() } }, sign)
  const head = h('header', {}, h('b', {}, 'Departures'), stations.length > 1 && h('small', {}, turn(-1, '‹', 'The station before'), where, turn(1, '›', 'The next station')))
  head.insertAdjacentHTML('beforeend', `<svg viewBox="-16 -16 32 32" aria-hidden="true"><circle r="15" fill="#f6e9c6"/>${times(12, (i) => `<path d="M0-13v2.500" transform="rotate(${i * 30})" stroke="#16191c" stroke-width="1.200"/>`)}${hand((now.getHours() % 12) / 12 + now.getMinutes() / 720, 7, 2.6)}${hand(now.getMinutes() / 60, 11, 1.8)}</svg>`)
  const list = h('ol'), draw = () => {
    const [port, all] = stations[at] ?? ['', []], leaving = all.toSorted((a, b) => leaves(from(a)) % 24 - leaves(from(b)) % 24), room = Math.max(0, ROWS - leaving.length)
    where.textContent = port && `From ${port}`
    list.replaceChildren(
    ...leaving.map((p, i) => row(line(p.voyage.to, clock(leaves(from(p))), p.voyage.kind === 'ship' ? '#8fd0f0' : '#f0b93c', i), `${clock(leaves(from(p)))}, by ${p.voyage.kind} from ${port} to ${bound(p)}`, () => board(p))),
    ...near.slice(0, room).map(({ place, left }, i) => row(line(ownName(place.info).text, left === 1 ? 'LAST ONE' : `${left} LEFT`, left < 4 ? '#8fe0a0' : '#f6e9c6', i), `${place.info.name}, ${left} left to find`, () => go(place))),
    ...(room && !near.length ? [row(line('Anywhere', 'BOARDING', '#8fe0a0', leaving.length), 'Anywhere, boarding')] : []),
    ...(room ? [row(line('Elsewhere', 'SOON', '#f6e9c6', leaving.length + (Math.min(room, near.length) || 1)), 'Elsewhere, soon')] : []))
  }
  draw()
  return h('div.departures', {}, head, list)
}
/** A platform at the foot of the last page. */
export const platform = () => put('scenery', fill(550, 330, `
  <g transform="translate(0 6)">${c(420, 120, 36, '#f0b562')}
  ${p('M0 196l70-74 44 40 66-80 60 74 46-40 70 60 66-56 60 56 68-40v90H0z', '#c3cdbd')}${peak(110, 220, 230, 100, '#8fae9f')}${peak(330, 220, 220, 84, '#7da093')}
  ${p('M0 206q140-16 290-2t260-6v60H0z', '#94ad70')}${fir(30, 222, 44)}${fir(54, 226, 34, '#3f7f5c')}${fir(500, 220, 46)}${fir(524, 226, 36, '#3f7f5c')}${fir(268, 218, 30)}
  ${r(0, 240, 550, 5, '#6b6660')}${r(0, 236, 550, 2.5, '#8d8880')}
  <g class="train">${p('M-60 238v-40q0-10 10-10h352q34 0 48 34l5 16z', RED)}${p('M-60 226h410l5 12H-60z', '#8f2a1f')}${p('M306 196q24 2 34 24h-40v-24z', '#bfe0e6')}${times(7, (i) => r(-44 + i * 48, 197, 34, 17, '#fdf0c4', 'rx="3"'))}${r(-60, 189, 362, 3, '#e8695a')}${times(8, (i) => c(-36 + i * 49, 240, 6, INK) + c(-36 + i * 49, 240, 2.200, '#8d8880'))}${c(346, 229, 3.500, '#fff6cf')}</g>
  ${p('M0 254h550v90H0z', '#d9cda8')}${p('M0 254h550v6H0z', '#fffaee')}${l('M0 270h550', '#e3a72f', 3, 'stroke-dasharray="16 7"')}
  ${l('M476 288V150q0-12 12-12h10', INK, 4)}${p('M490 138h26l-5 14h-16z', INK)}${e(503, 153, 8, 3, '#ffe9a8')}
  ${r(398, 178, 118, 26, '#1f5d86', 'rx="3"')}${r(401, 181, 112, 20, 'none', 'stroke="#fffaee" stroke-width="1.500"')}${word('PLATFORM 1', 457, 196.5, 14, '#fffaee', 'letter-spacing="1"')}
  ${l('M66 262h112M66 270h112', '#6b3d1e', 5)}${l('M66 246h112', '#6b3d1e', 5)}${l('M78 244v44M166 244v44', INK, 4)}
  ${move(214, 288, 1, `${r(-24, -34, 48, 34, '#8b5530', 'rx="4"')}${l('M-8-34v-6h16v6', INK, 3)}${r(-14, -34, 5, 34, '#4a2915')}${r(9, -34, 5, 34, '#4a2915')}${c(0, -17, 6.5, '#e3a72f')}${r(-23, -14, 9, 8, '#2a7f8c')}`)}
  ${move(110, 262, 1, `${p('M-9 0q-3-16 6-18 11-2 12 8l1 10z', '#5a4a3c')}${c(6, -20, 6, '#5a4a3c')}${p('M1-24l1-7 4 5zM7-26l4-5 1 7z', '#5a4a3c')}${c(8, -20.5, 1, '#ffe9a8')}${l('M-9-2q-9 0-8-8', '#5a4a3c', 3)}`)}</g>`, 'YMax'))

// ---- The bottom
/** The jumper: roses from Selbu between rows of dots. */
const wool = (() => {
  const rows = Array.from({ length: 26 }, (_, y) => Array.from({ length: 18 }, (_, x) => { const dx = (x % 18) - 9, dy = y - 9; return y < 19 ? (rose(dx, dy, 5) || small(((x + 9) % 18) - 9, dy) ? 'w' : '.') : y === 20 || y === 24 ? 'r' : y === 22 && x % 3 ? 'w' : '.' }).join(''))
  return knit(rows, { w: '#f7f1e0', r: '#d2493a' }, '#23365c').slice(5, -2)
})()
/** Every thing: where it lies and how it is turned, and where it lies with what size in the narrow trunk of a phone. */
const things: [wide: [number, number], turn: number, tall: [number, number, number], drawing: string][] = [
  [[178, 172], -4, [135, 130, 0.85], `${p('M-132-96q50-16 82-12 48 22 98 0 40-2 86 14 8 90 2 214-138 12-268 0-8-120 0-216z', 'url(#wool)')}${p('M-50-108q48 34 98 0l-10-12q-38 14-78 0z', '#d2493a')}${l('M-50-108q48 34 98 0', '#f7f1e0', 3)}${p('M-134 96q134 12 270 0l-1 24q-134 12-268 0z', '#d2493a')}${times(26, (i) => l(`M${-128 + i * 10.3} 100v20`, '#0003', 2))}${l('M-104-84q-10 90 0 180M108-86q12 90 2 182', '#0a142a66', 4)}`],
  [[426, 128], 7, [97, 312, 0.74], `${r(-92, -62, 184, 122, '#33383d', 'rx="13"')}${r(-92, -36, 184, 66, '#6b3d1e')}${r(-46, -78, 78, 20, '#4a4f55', 'rx="5"')}${c(-4, 0, 47, '#16191c')}${c(-4, 0, 38, '#4a4f55')}${c(-4, 0, 29, '#101820')}${c(-4, 0, 19, '#27506b')}${c(-12, -9, 6, '#bfe0e6', 'opacity=".8"')}${r(54, -54, 26, 13, '#bfe0e6', 'rx="2"')}${c(-70, -52, 7, '#c9973c')}${r(-84, 36, 40, 14, CREAM, 'rx="2"')}${word('SMILE', -64, 47, 11, RED)}`],
  [[448, 330], 14, [314, 140, 0.8], `${r(-34, -100, 68, 206, '#2f6b4f', 'rx="16"')}${r(-34, -58, 68, 7, '#d9e0dc')}${r(-34, 70, 68, 7, '#d9e0dc')}${r(-28, -122, 56, 48, '#d9e0dc', 'rx="8"')}${r(-28, -98, 56, 4, '#a9b4ae')}${r(-24, -44, 9, 108, '#ffffff3a', 'rx="4"')}${word('COFFEE', 0, 10, 17, CREAM, 'transform="rotate(-90 0 5)" letter-spacing="3"')}`],
  [[118, 392], 6, [92, 425, 0.75], `${r(-86, -50, 172, 100, '#c9d3d2', 'rx="20"')}${r(-86, -50, 172, 88, '#e4eae8', 'rx="20"')}${r(-74, -39, 148, 66, 'none', 'rx="13" stroke="#aebab8" stroke-width="2"')}${r(-20, 34, 40, 13, '#8d9a98', 'rx="4"')}${word('LUNCH', 0, 6, 28, '#c23b2a', 'letter-spacing="3"')}${word('(was)', 0, 22, 12, '#5a6468')}`],
  [[170, 474], -12, [226, 440, 0.75], `${r(-78, -6, 150, 12, '#2a7f8c', 'rx="6"')}${r(-20, -3, 60, 3, '#fff6', 'rx="1.500"')}${r(-76, -15, 34, 11, '#fffdf5', 'rx="2"')}${times(6, (i) => l(`M${-73 + i * 5.6}-15v9`, i % 2 ? '#9cc4cf' : '#dfe6e4', 2.5))}`],
  [[312, 430], 0, [268, 312, 0.82], `${c(0, 0, 60, '#c9973c')}${c(0, 0, 51, CREAM)}${times(24, (i) => `<path d="M0-49v${i % 6 ? 6 : 11}" transform="rotate(${i * 15})" stroke="${INK}" stroke-width="${i % 6 ? 1.2 : 2.4}"/>`)}${word('N', 0, -24, 15, RED)}${word('S', 0, 35, 13, INK)}${word('E', 29, 5, 13, INK)}${word('W', -29, 5, 13, INK)}<g class="needle">${p('M0-21l6 21h-12z', RED)}${p('M0 21l6-21h-12z', '#4a4f55')}</g>${c(0, 0, 4.500, '#c9973c')}${r(-9, -76, 18, 17, '#a87a28', 'rx="6"')}`],
  [[110, 592], -7, [92, 556, 0.76], `${r(-88, -66, 176, 138, '#1f5d86', 'rx="4"')}${r(-88, -66, 15, 138, '#16415f')}${r(-60, -48, 134, 100, 'none', 'rx="2" stroke="#fbf1d8" stroke-width="1.500"')}${word('HOW TO SAY', 7, -22, 14, CREAM, 'letter-spacing="2"')}${word('HELLO', 7, 17, 33, '#f0c75a')}${word('almost everywhere', 7, 38, 12, CREAM)}`],
  [[292, 600], 5, [238, 628, 0.78], `${p('M-62-44h104q30 0 30 30T42 16H10v34q0 22-24 22h-48q-20 0-20-20V-24q0-20 20-20z', '#b8433a', 'transform="translate(6 -8)"')}${r(-74, -52, 60, 116, '#fbf1d8', 'rx="12"', )}${times(5, (i) => l(`M-70 ${-34 + i * 20}h52`, '#1f5d86', 6))}${r(-6, -34, 56, 100, '#fbf1d8', 'rx="12"')}${times(4, (i) => l(`M-2 ${-16 + i * 20}h48`, RED, 6))}`],
  [[452, 572], -9, [268, 532, 0.78], `${r(-74, -52, 148, 104, '#e3a72f', 'rx="3"')}${p('M-74-52h50v104h-50z', RED)}${p('M-24-52h10v104h-10z', '#fbf1d8')}${word('FOR THE TOP', 30, -14, 13, INK)}${word('milk chocolate', 30, 6, 12, INK)}${word('(gone by the car park)', 30, 25, 8.500, INK)}${p('M-74-52l-9 6 5 7-6 7 6 7-6 7 6 7-6 7 6 7-6 7 6 7-6 7 6 7-5 7 9 6z', '#d9e0dc')}`],
]
const defs = `<defs><pattern id="wool" width="72" height="96.200" patternUnits="userSpaceOnUse"><image href="${wool}" width="72" height="96.200"/></pattern>
  <filter id="lie" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="5" stdDeviation="4" flood-color="#2a120a" flood-opacity=".5"/></filter></defs>`
/** The bottom of the trunk, seen from above, with everything in its place. */
export const packed = () => { const el = put('packing', narrow()
    ? fill(360, 690, defs + things.map(([, turn, [x, y, k], d]) => move(x, y, k, `<g filter="url(#lie)">${d}</g>`, turn)).join(''))
    : fill(550, 720, defs + things.map(([[x, y], turn, , d]) => move(x, y, 1, `<g filter="url(#lie)">${d}</g>`, turn)).join(''))); el.prepend(h('i.cotton')); el.setAttribute('role', 'img'); el.removeAttribute('aria-hidden'); el.setAttribute('aria-label', 'Packed: a jumper, a camera, coffee, a lunch box, a toothbrush, a compass, a phrase book, socks and chocolate'); return el }

const cloth = svg(36, 36, '<path d="M0 0h36v36H0z" fill="#e9dcc0"/><path d="M0 0h12v36H0z" fill="#a9493a"/><path d="M15 0h2v36h-2zM31 0h2v36h-2z" fill="#a9493a"/>' + noise(36, 36, '#0000', '#6b4a2a', '.7', 3, 1, -0.45))
const damask = svg(60, 60, `<path d="M0 0h60v60H0z" fill="#9b4436"/><g fill="none" stroke="#b25f4c" stroke-width="2"><path d="M30 6q10 12 0 24-10-12 0-24zM30 30q10 12 0 24-10-12 0-24zM6 30q12-10 24 0-12 10-24 0zM30 30q12-10 24 0-12 10-24 0z"/></g><g fill="#b25f4c"><circle cx="0" cy="0" r="4"/><circle cx="60" cy="0" r="4"/><circle cx="0" cy="60" r="4"/><circle cx="60" cy="60" r="4"/></g>`)
export const inside = `
  & .endpaper { background: #a9493a; padding: 0; } & .endpaper .body { display: none; } & .endpaper footer { margin: auto 8px 0; z-index: 2; } & .endpaper .corner-turn { color: #fff; text-shadow: 0 1px 4px #000; } & .endpaper.verso footer .corner-turn[data-way='1'], & .endpaper.recto footer .corner-turn[data-way='1'] { margin-left: auto; }
  & .cotton { position: absolute; inset: 0; background: ${cloth} 0 0 / 36px 36px; box-shadow: inset 0 0 60px #4a2010aa; } & .lid .cotton { background: ${damask} 0 0 / 60px 60px; }
  & :is(.lid, .packing) { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; container-type: size; }
  & :is(.lid, .packing, .scenery) .fill { position: absolute; inset: 0; width: 100%; height: 100%; }
  & .ribbons { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  & .snap { position: absolute; translate: -50% -50%; width: min(37.5%, 28cqh); padding: 7px 7px 0; background: #fffdf5; border-radius: 2px; box-shadow: 0 3px 8px #2a120a99; transition: scale .18s; & :is(svg, img) { display: block; width: 100%; aspect-ratio: 5 / 4; object-fit: cover; } & span { display: block; padding: 4px 2px 5px; font: 400 clamp(12px, 2.7cqh, 16px)/1.15 Kalam, var(--text); color: ${INK}; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }
  & .snap::before { content: ''; position: absolute; left: 50%; top: -5px; width: 13px; height: 13px; translate: -50%; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #f7e2a0, #c08a2e 65%); box-shadow: 0 2px 3px #0008; }
  & .snap:disabled { cursor: default; } & .snap:enabled:is(:hover, :focus-visible) { scale: 1.06; }
  & .pocket { position: absolute; left: 0; right: 0; bottom: 0; height: 30%; pointer-events: none; & .fill { overflow: visible; } }
  & .front .body { align-content: start; gap: 8px; } & .title .body { padding-top: 5%; } & .front h2 { line-height: 1.05; }
  & .front .body > * { position: relative; }
  & .front footer { position: relative; z-index: 1; color: ${INK}; }
  & .front .scenery { position: absolute; left: 0; right: 0; bottom: 0; height: 43%; pointer-events: none; }
  & .ticket { width: min(100%, 420px); rotate: -2deg; margin: 8px 0 6px; filter: drop-shadow(0 3px 5px #0005); & svg { display: block; width: 100%; max-height: calc(var(--high) * .27); font-family: var(--sign); font-weight: 600; } }
  & .sum { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 22px; margin: 4px 0 0; padding: 6px 18px; }
  & .departures { width: min(100%, 470px); margin: 0 0 12px; padding: 10px 14px 12px; background: #16191c; border: 7px solid #4a4f55; border-radius: 10px; box-shadow: 0 5px 12px #0006; font-family: var(--sign); font-weight: 600;
    & header { display: flex; align-items: center; gap: 12px; margin-bottom: 7px; color: #f0b93c; font-size: 20px; & small { flex: 1; text-align: left; display: flex; align-items: center; gap: 2px; font-size: 15px; color: #b9b6a8; & span { min-width: 0; } & button { width: 30px; height: 30px; font-size: 24px; line-height: 1; color: #f0b93c; } } & svg { width: 30px; } }
    & ol { list-style: none; padding: 0; display: grid; gap: 5px; } & li > * { display: block; width: 100%; padding: 0; } & svg { display: block; width: 100%; } & button:is(:hover, :focus-visible) { filter: brightness(1.35); } }
  & .departures::before { content: ''; position: absolute; left: 16%; right: 16%; bottom: calc(100% + 7px); height: 60px; border: solid #4a4f55; border-width: 0 6px; }
  & .last-page .body { padding-top: 34px; }
  & .last-page h2 { font-size: clamp(34px, 4vw, 46px); }
  & .flap { transform-box: fill-box; transform-origin: 50% 50%; }
  @media (prefers-reduced-motion: no-preference) {
    & .tome:not(.moving) .flap { animation: flap .32s both; }
    & .drift { animation: drift 40s ease-in-out infinite alternate; } & .ferry { animation: sail 50s ease-in-out infinite alternate; }
    & .tome:not(.moving) .train { animation: arrive 2.6s cubic-bezier(.1, .6, .3, 1) both; }
    & .sails { transform-origin: 0 -30px; animation: sails 14s linear infinite; }
    & .needle { animation: needle 5s ease-in-out infinite alternate; }
  }
  @media (max-width: 759.9px) { & .endpaper footer { display: flex; margin: auto 0 0; } & .front .scenery { height: 37%; } }
  @media (max-height: 740px) { & .front .scenery { height: 29%; mask-image: linear-gradient(#0000, #000 30%); } & .front h2 { font-size: 42px; } & .front .body { gap: 4px; } & .departures { width: min(100%, 370px); border-width: 5px; margin-bottom: 4px; } & .last-page .body { padding-top: 20px; } & .last-page h2 { font-size: 32px; } & .title .body { padding-top: 12px; } }`
export const moves = `@keyframes sails { to { transform: rotate(360deg); } } @keyframes flap { 0% { transform: scaleY(0); } 30% { transform: scaleY(1); } 31% { transform: scaleY(0); } 65% { transform: scaleY(1); } 66% { transform: scaleY(0); } } @keyframes drift { to { transform: translateX(60px); } } @keyframes sail { from { transform: translateX(-20px); } to { transform: translateX(120px); } } @keyframes arrive { from { transform: translateX(-420px); } } @keyframes needle { from { transform: rotate(-9deg); } to { transform: rotate(7deg); } }`
