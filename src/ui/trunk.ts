// What the logbook is bound in: a leather travelling trunk, with a sticker for every place where everything is found (stickers/).
import type { Put } from '@/core/progress'
import type { Place } from '@/core/registry'
import { sound } from '@/engine/sound'
import { h } from './dom'
import { inside, moves } from './lining'
import { noise, svg, times } from './patterns'
import { draw } from './stickers'
import { CREAM, INK } from './stickers/kit'

/** The same numbers every time. */
function dice(seed: number) {
  let s = seed * 7919 + 13
  return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a) }
}

// ---- Where the stickers go
export type Box = { x: number; y: number; w: number; h: number; round?: boolean }
export type Spot = { x: number; y: number; size: number; turn: number }
/** How far a point is from a box, or from the circle in it. Nothing, when it is inside. */
export const away = (b: Box, x: number, y: number) => b.round
  ? Math.max(0, Math.hypot(x - b.x - b.w / 2, y - b.y - b.h / 2) - b.w / 2)
  : Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h))
/**
 * Every new sticker goes where there is most room left, which in the end is on top of others. They lie over the edges of the `things` on the cover,
 * the first ones rather there than on bare leather, but never over what is in `keep`: the words, and the middle of the globe.
 * A sticker only looks at those before it, so what is on the trunk stays where it is when a new one comes. `own` are those that somebody has moved,
 * by number. Only the ones that came after that know about it, so nothing else moves then either.
 */
export function spots(n: number, w: number, h: number, things: Box[], keep: Box[], seed: number, own: ReadonlyMap<number, Put> = new Map()): Spot[] {
  const r = dice(seed), all: Spot[] = [], put: Spot[] = [], unit = Math.min(w, h) * (w / h < 0.6 ? 1.08 : 1) / 100
  for (let k = 0; k < n; k++) {
    const size = unit * Math.max(18.5, 25 - Math.max(0, k - 7) * 0.4), rim = size * 0.4
    const there = all.map((o, j) => (own.has(j) && Math.floor(own.get(j)![3]) <= k ? put[j] : o)), mine = own.get(k)
    let best: Spot = { x: 0, y: 0, size, turn: 0 }, most = -Infinity
    for (let i = 0; i < 300; i++) {
      const x = r(rim, w - rim), y = r(rim, h - rim), turn = r(-15, 15)
      const over = Math.min(0, ...keep.map((b) => away(b, x, y) - size * CLEAR))
      const room = Math.min(size * 2.2, ...there.map((o) => Math.hypot(o.x - x, o.y - y)))
      const edge = things.some((b) => away(b, x, y) < size * 0.36) ? size * (k < 6 ? 0.5 : 0.12) : 0
      const score = over < 0 ? over * 1000 : room + edge
      if (score > most) { most = score; best = { x, y, size, turn } }
    }
    all.push(best)
    put.push(mine ? { ...settle(mine[0] * w, mine[1] * h, size, w, h, keep), size, turn: mine[2] } : best)
  }
  return put
}
/** May a sticker be put there? Not over the edge, and not over the words or the middle of the globe. */
export const fits = (x: number, y: number, size: number, w: number, h: number, keep: Box[]) => x >= size * RIM && y >= size * RIM && x <= w - size * RIM && y <= h - size * RIM && keep.every((b) => away(b, x, y) >= size * NEAR)
/** The nearest place where it fits: the cover has another shape on another screen. */
function settle(x: number, y: number, size: number, w: number, h: number, keep: Box[]) {
  for (let i = 0; i < 1500; i++) { const r = size * 0.05 * Math.sqrt(i), a = i * 2.4, p = { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }; if (fits(p.x, p.y, size, w, h, keep)) return p }
  return { x, y }
}
/** From the middle of a sticker to the nearest word, in sticker sizes. */
export const CLEAR = 0.6
/** Somebody who does it by hand may come closer, and nearer to the edge. */
const NEAR = 0.48, RIM = 0.3
/** Eight on the front, eight on the back, and then two on the front for every one on the back: there is more room. */
const onFront = (i: number) => (i < 16 ? i < 8 : i % 3 !== 0)
/** What a cover with stickers can tell about itself, in its own pixels. */
export interface Laid { /** Where a spot on the screen is on the cover. */ at(x: number, y: number): { x: number; y: number }; fits(x: number, y: number, size: number): boolean; /** Keeps a sticker there. */ put(el: HTMLElement, x: number, y: number): void; size(el: HTMLElement): number }
/** Measures the cover and puts the stickers in their places, again whenever it gets another size. `own` tells where the moved ones are, and `moved` hears about it when somebody drags one. */
function lay(cover: HTMLElement, pile: HTMLElement, seed: number, own: () => Record<string, Put>, moved: (path: string, at: Put) => void): Laid {
  const box = (e: HTMLElement): Box => {
    let x = 0, y = 0
    for (let o: HTMLElement | null = e; o && o !== cover; o = o.offsetParent as HTMLElement | null) { x += o.offsetLeft; y += o.offsetTop }
    return { x, y, w: e.offsetWidth, h: e.offsetHeight }
  }
  const all = (what: string) => [...cover.querySelectorAll<HTMLElement>(what)], stickers = [...pile.children] as HTMLElement[]
  /** The globe is smaller than its box. */
  const globe = (part: number) => all('.world').map(box).map((b) => { const w = b.w * part; return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - w) / 2, w, h: w, round: true } })
  const keep = () => [...all('.named > *, .blurb > *').map(box), ...globe(0.6)]
  const place = () => {
    if (!cover.offsetWidth) return
    const mine = own(), put = spots(stickers.length, cover.offsetWidth, cover.offsetHeight, [...all('.named, .blurb').map(box), ...globe(0.82)], keep(), seed, new Map(stickers.flatMap((el, i) => (mine[el.dataset.path!] ? [[i, mine[el.dataset.path!]]] : []))))
    // The last one that was touched is on top, and under whatever comes after it.
    put.forEach((s, i) => Object.assign(stickers[i].style, { left: `${s.x.toFixed(1)}px`, top: `${s.y.toFixed(1)}px`, width: `${s.size.toFixed(1)}px`, rotate: `${s.turn.toFixed(0)}deg`, zIndex: String(Math.round(2000 * (mine[stickers[i].dataset.path!]?.[3] ?? i + 0.5) - 1000)) }))
  }
  const seen = new ResizeObserver(place)
  for (const e of [cover, ...all('.named, .world, .blurb')]) seen.observe(e)
  const laid: Laid = {
    at(x, y) { const b = cover.getBoundingClientRect(), k = cover.offsetWidth / b.width; return { x: (x - b.x) * k, y: (y - b.y) * k } },
    fits: (x, y, size) => fits(x, y, size, cover.offsetWidth, cover.offsetHeight, keep()),
    size: (el) => parseFloat(el.style.width),
    put(el, x, y) {
      const n = stickers.length, again = Object.values(own()).filter((p) => Math.floor(p[3]) === n).length
      moved(el.dataset.path!, [+(x / cover.offsetWidth).toFixed(4), +(y / cover.offsetHeight).toFixed(4), parseFloat(el.style.rotate) || 0, +(n + Math.min(0.49, (again + 1) * 0.001)).toFixed(3)])
      place()
    },
  }
  for (const el of stickers) grab(el, laid)
  return laid
}
/** A sticker on the cover can be dragged. A tap is still a tap. */
function grab(el: HTMLElement, laid: Laid) {
  let from: { x: number; y: number; left: number; top: number } | undefined, off = false
  const spot = (e: PointerEvent) => { const p = laid.at(e.clientX, e.clientY); return { x: from!.left + p.x - from!.x, y: from!.top + p.y - from!.y } }
  const end = (e: PointerEvent, drop: boolean) => {
    if (!from) return
    const { x, y } = spot(e), { left, top } = from
    from = undefined
    if (!off) return
    el.classList.remove('held', 'no')
    if (drop && laid.fits(x, y, laid.size(el))) { laid.put(el, x, y); sound.hiss({ from: 900, to: 140, dur: 0.12, vol: 0.16 }); sound.note(38, { voice: 'wood', vol: 0.2, dur: 0.2 }) }
    else Object.assign(el.style, { left: `${left}px`, top: `${top}px` })
  }
  el.addEventListener('pointerdown', (e) => { if (e.button) return; off = false; from = { ...laid.at(e.clientX, e.clientY), left: parseFloat(el.style.left), top: parseFloat(el.style.top) }; el.setPointerCapture(e.pointerId) })
  el.addEventListener('pointermove', (e) => {
    if (!from) return
    const { x, y } = spot(e)
    if (!off && Math.hypot(x - from.left, y - from.top) < 6) return
    off = true
    Object.assign(el.style, { left: `${x}px`, top: `${y}px` })
    el.classList.add('held')
    el.classList.toggle('no', !laid.fits(x, y, laid.size(el)))
  })
  el.addEventListener('pointerup', (e) => end(e, true))
  el.addEventListener('pointercancel', (e) => end(e, false))
  el.addEventListener('click', (e) => { if (off) { e.stopImmediatePropagation(); off = false } }, { capture: true })
}

// ---- The trunk itself
const leather = svg(260, 260, noise(260, 260, '#8b5530', '#5f3519', '.035 .05', 4, 2.2, -0.95) + noise(260, 260, '#0000', '#4c2a14', '.5', 9, 1.5, -0.8))
const strap = (x: number) => `<i class="strap" style="left:${x}%"><b></b><b></b></i>`
const fittings = strap(24) + strap(76) + times(4, (i) => `<i class="brass" style="rotate:${i * 90}deg;${i === 0 || i === 3 ? 'left' : 'right'}:0;${i < 2 ? 'top' : 'bottom'}:0"></i>`)
const corner = svg(80, 80, `<defs><linearGradient id="m" x2="1" y2="1"><stop stop-color="#fbe6a2"/><stop offset=".45" stop-color="#c9973c"/><stop offset="1" stop-color="#7c5518"/></linearGradient></defs><path d="M0 9a9 9 0 0 1 9-9h63q6 0 5 6Q68 68 6 77q-6 1-6-5z" fill="url(#m)" stroke="#5b3c10"/><path d="M8 66Q58 58 66 8" fill="none" stroke="#7c5518"/><g fill="#7c5518"><circle cx="15" cy="15" r="4"/><circle cx="55" cy="13" r="3.500"/><circle cx="13" cy="55" r="3.500"/></g><g fill="#fff3c4"><circle cx="14" cy="14" r="1.800"/><circle cx="54" cy="12" r="1.500"/><circle cx="12" cy="54" r="1.500"/></g>`)
const buckle = svg(40, 34, '<rect x="3" y="4" width="34" height="26" rx="4" fill="none" stroke="#7c5518" stroke-width="6"/><rect x="3" y="3.500" width="34" height="26" rx="4" fill="none" stroke="#e2b95c" stroke-width="4"/><path d="M20 17v14" stroke="#f4dc97" stroke-width="3.500" stroke-linecap="round"/>')

/** `all` are the places with a sticker, the newest last: it is on top. */
export const trunk = {
  fittings,
  /** The stickers for the front (0) or the back (1). They lie on top of everything on the cover, so `lay` them when that is there. */
  pile: (all: Place[], side: 0 | 1, open: (place: Place) => void) => all.filter((_, i) => onFront(i) === !side).map((p) => {
    // Not in the way of the tab key: the contents have them all, in order.
    const el = h('button.slapped', { tabindex: '-1', 'data-path': p.path, 'aria-label': p.info.name, title: `${p.info.name}. Drag it to move it`, onclick: () => open(p) })
    el.innerHTML = draw(p)
    return el
  }),
  /** Which side the sticker with this number goes on. */
  side: (i: number): 0 | 1 => (onFront(i) ? 0 : 1),
  lay,
}

const css = `
  --cloth: ${leather};
  & .cloth { color: ${CREAM}; background: linear-gradient(90deg, #0008, #0000 5%, #ffffff1f 7%, #0000 9%), radial-gradient(90% 70% at 40% 30%, #ffdca033, #0000 60%, #2008 130%), var(--cloth); }
  & .back-cover { background: linear-gradient(270deg, #0008, #0000 5%, #ffffff1f 7%, #0000 9%), radial-gradient(90% 70% at 60% 30%, #ffdca033, #0000 60%, #2008 130%), var(--cloth); }
  & .cloth::before { inset: 9px !important; border: 2px dashed #efc98d; outline: 0; border-radius: 6px; opacity: .75; }
  & .strap { position: absolute; top: 0; bottom: 0; width: 9%; translate: -50%; background: linear-gradient(90deg, #0005, #ffffff1c 12% 86%, #0006), #4a2915; box-shadow: 0 0 7px #0009; }
  & .strap::before { content: ''; position: absolute; inset: 0 4px; border: dashed #c99a62; border-width: 0 1.5px; }
  & .strap b { position: absolute; left: -7px; right: -7px; height: 38px; top: 7%; background: ${buckle} center / 100% 100% no-repeat; filter: drop-shadow(0 2px 2px #0008); } & .strap b + b { top: auto; bottom: 7%; rotate: 180deg; }
  & .brass { position: absolute; width: 62px; height: 62px; background: ${corner} 0 0 / 100% 100% no-repeat; filter: drop-shadow(0 1px 3px #0009); }
  & .slapped { position: absolute; padding: 0; aspect-ratio: 1; translate: -50% -50%; filter: drop-shadow(0 1px 1.5px #000a); transition: scale .15s; } & .slapped:hover { scale: 1.07; } & .slapped, & .slapped .sticker { pointer-events: none; } & .slapped .sticker > * { pointer-events: visiblePainted; cursor: pointer; }
  & .slapped { touch-action: none; &.held { z-index: 999999 !important; scale: 1.1; filter: drop-shadow(0 12px 10px #0008); transition: none; & .sticker > * { cursor: grabbing; } } &.no { opacity: .55; } } & .pile-of-stickers { isolation: isolate; user-select: none; }
  & .front-cover { justify-content: flex-start; padding: 11% 12% 60px; gap: 0; }
  & .front-cover > .named { position: relative; padding: 13px 34px 11px; text-align: center; background: ${CREAM}; color: ${INK}; border-radius: 5px; outline: 1.5px solid #a4772f; outline-offset: -6px; box-shadow: 0 0 0 5px #5b3218, 0 0 0 6.5px #c99a62, 0 3px 9px 5px #0007; rotate: -1.2deg; & span { font: 700 clamp(34px, 4.6vw, 54px)/1 'Stardos Stencil', var(--title); color: #7a2a1c; } & small { display: block; font: 600 14px var(--text); margin-top: 4px; } }
  & .front-cover .world { width: min(78%, 60cqh); flex: none; margin: auto 0; clip-path: circle(41%); background: radial-gradient(circle, ${CREAM} 60%, #0000 61%); }
  & .over { bottom: 12px; padding: 4px 14px; color: ${INK}; background: ${CREAM}; font-weight: 700; text-decoration: none; box-shadow: 0 1px 4px #0008; } & .over:hover { background: #fff; }
  & .blurb { position: relative; background: ${CREAM}; color: ${INK}; padding: 40px 28px 20px; border-radius: 26px 26px 8px 8px; box-shadow: 0 0 0 6px #5b3218, 0 0 0 7.5px #c99a62, 0 5px 14px 6px #0007; & h3 { color: #7a2a1c; margin-bottom: 8px; } & p { font-size: 15.5px; line-height: 1.38; margin-top: 7px; } & .small { font-size: 13px; margin-top: 10px; } }
  & .blurb::before { content: ''; position: absolute; left: 50%; top: 11px; width: 20px; height: 20px; translate: -50%; border-radius: 50%; background: #4a2915; box-shadow: 0 0 0 4px #d3a549, 0 0 0 5px #7c5518; }
  & .page:is(.contents, .front, .index) { background: ${svg(200, 200, noise(200, 200, '#f8edd3', '#d8bf8c', '.03 .05', 6, 0.7, -0.28))}; }
  & :is(.contents, .front) h2, & .index .body > h2 { font-family: 'Stardos Stencil'; color: #7a2a1c; font-weight: 700; }
  & .contents h2, & .index .body > h2 { display: table; padding: 5px 18px 4px; margin-left: -6px; border: 2.5px solid #7a2a1c; border-radius: 4px; rotate: -1.5deg; font-size: 27px; }
  & .award-table { position: fixed; inset: 0; pointer-events: none; display: grid; place-items: center; overflow: hidden; user-select: none;
    & .sheet { width: min(46vw, 40vh, 300px); aspect-ratio: 1; filter: drop-shadow(0 26px 18px #0007); }
    & > p { position: absolute; top: calc(50% + min(26vw, 22vh, 170px)); display: grid; justify-items: center; padding: 8px 26px 10px; background: ${CREAM}; color: ${INK}; border-radius: 6px; box-shadow: 0 8px 26px #0008; & b { font: 700 28px/1.1 'Stardos Stencil', var(--title); color: #7a2a1c; } & span { font: 600 14px var(--text); order: -1; } }
    & > i { position: absolute; border-radius: 50%; border: 3px solid #fff6dc; }
    & > .hint { width: max-content; max-width: 94vw; text-align: center; & b { font-size: min(28px, 6vw); } }
    & .sheet.loose { pointer-events: auto; touch-action: none; cursor: grab; &:active { cursor: grabbing; } &.no { opacity: .55; } }
    &.new-ticket { & .sheet { width: auto; aspect-ratio: auto; } & > i { border-radius: 12px; } & > p { top: calc(50% + 130px); max-width: 94vw; text-align: center; } } }
  &.award :is(.marks, button.over, .corner-turn, .mark-it) { visibility: hidden; } & > .skip { position: fixed; left: 50%; top: 26px; translate: -50%; padding: 8px 22px; border-radius: 99px; background: #fffaf0e0; font-weight: 700; box-shadow: 0 4px 14px #0004; } & > .skip:hover { background: #ffe9a8; }
  @container (max-aspect-ratio: 6 / 10) { & .front-cover .world { width: 84%; } }
  @container (max-height: 560px) { & .strap b { display: none; } & .front-cover { padding-top: 5%; } & .blurb { padding: 30px 24px 12px; & h3 { font-size: 24px; margin: 0; } & p { font-size: 14px; margin-top: 4px; } & .small { font-size: 12px; } } }`
/** Its looks go to the page once, the first time somebody opens the logbook. */
let dressed = false
export function pack() {
  if (dressed) return
  dressed = true
  const sheet = document.createElement('style')
  sheet.textContent = `.logbook { ${css}${inside} } ${moves}`
  document.head.append(sheet)
}
