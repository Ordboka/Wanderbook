// Which paper a place writes on. Every place can have a `design.ts`; the others share the one of the place around them. Where there is none at all, it is plain airmail.
import { defineDesign, type Design } from '@/core/types'
import type { Place } from '@/core/registry'
import { svg } from './patterns'

export const mail = defineDesign(() => ({
  about: 'The edge of an airmail envelope. The buttons are stamps, and the Wanderbook is the letter.',
  band: svg(52, 72, '<rect width="52" height="72" fill="#fffdf6"/><path d="M0 72L36 0H52L16 72zM-52 72L-16 0H0L-36 72z" fill="#c8202f"/><path d="M26 72L62 0H78L42 72zM-26 72L10 0H26L-10 72z" fill="#27408b"/>'),
  tall: 0.2,
  paper: '#fffdf5',
  pen: '#27408b',
  accent: '#c8202f',
  stamp: '#2c5aa0',
  face: 'Kalam',
  css: `
  & .round { width: 42px; height: 48px; color: #fff; border: 5px solid #fff; background: #d98a1c; mask: radial-gradient(50% 50%, #0000 62%, #000 70%) -3px -3px / 6px 6px, linear-gradient(#000 0 0) center / calc(100% - 6px) calc(100% - 6px) no-repeat; border-radius: 0; }
  & .round:nth-child(2) { background: #2f7d5b; } & .round:nth-child(3) { background: #2c5aa0; } & .round:nth-child(4) { background: #7a4a8c; } & .needle { height: 30px; }
  & .book { height: 48px; border-radius: 4px; border: 5px solid; border-image: repeating-linear-gradient(-45deg, #c8202f 0 8px, #fff 8px 13px, #27408b 13px 21px, #fff 21px 26px) 5; background: #fffdf6; }`,
}))

/** The place whose design counts here. */
export const dressedBy = (place: Place | undefined): Place | undefined => (!place || place.design ? place : dressedBy(place.parent))

const rule = (key: string, d: Design) => {
  const vars: Record<string, string | number | undefined> = { band: d.band, tall: d.tall ?? 1, paper: d.paper, pen: d.pen, accent: d.accent, stamp: d.stamp, face: d.face && `'${d.face}'`, weight: d.weight, size: d.size, north: d.north, south: d.south }
  return `[data-design='${key}'] { ${Object.entries(vars).filter(([, v]) => v !== undefined).map(([k, v]) => `--${k}: ${v};`).join(' ')} ${d.css ?? ''} ${d.blank ? blank(d.blank, d.pen) : ''} }`
}
/** A pencil drawing in place of the question mark. It stays pale: white is not found yet. */
const blank = (shapes: string, pen: string) => `& .photo.empty.secret > span { font-size: 0; color: #0000; width: 74%; height: 80%; opacity: .5; background: ${svg(48, 48, `<g fill="none" stroke="${pen}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shapes}</g>`).replace("preserveAspectRatio%3D%22none%22", '')} center / contain no-repeat; }`
const made = new Set<string>()
/** Gives an element, and everything in it, the design of a place. */
export function dress(el: HTMLElement, place: Place) {
  const by = dressedBy(place), key = by?.path ?? ''
  el.dataset.design = key
  if (made.has(key)) return
  made.add(key)
  const sheet = document.createElement('style')
  sheet.textContent = rule(key, (by?.design ?? mail)())
  document.head.append(sheet)
}
