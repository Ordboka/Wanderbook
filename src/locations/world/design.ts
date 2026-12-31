import { defineDesign } from '@/core/types'
import { book, buttons, noise, svg, times } from '@/ui/patterns'

const SEPIA = '#4b3521', BRASS = '#c9993a'
/** A compass rose with `n` points, as on a chart. */
const points = (x: number, y: number, r: number, n: number, light: string, dark: string) => times(n, (i) => `<g transform="translate(${x} ${y}) rotate(${(i * 360) / n})"><path d="M0 ${-r}L${r * 0.17} ${-r * 0.2}L0 0z" fill="${dark}"/><path d="M0 ${-r}L${-r * 0.17} ${-r * 0.2}L0 0z" fill="${light}"/></g>`)

// An old sea chart, and the brass instruments that lie on it.
export default defineDesign(() => ({
  about: 'The band is the edge of an old sea chart, where every other degree is dark. The buttons are brass instruments, the kind that lay on top of the chart to keep it from rolling up.',
  // The frame of the chart: every other degree is dark.
  band: svg(96, 72, `<rect width="96" height="72" fill="#f3e6c4"/><path d="M0 0h96v7H0zM0 65h96v7H0z" fill="${BRASS}"/><path d="M0 14h48v22H0zM48 36h48v22H48z" fill="${SEPIA}"/><path d="M0 13h96M0 36h96M0 59h96" stroke="${SEPIA}" stroke-width="2.5"/>`),
  tall: 0.36,
  paper: '#f8eed6',
  pen: '#1c5c60',
  accent: '#8f4a1c',
  stamp: '#2b7f86',
  face: 'IM Fell English',
  weight: 400,
  size: '26px',
  north: '#d9572f',
  south: '#fff3d6',
  css: `
  & .plate:first-child { background: ${svg(300, 190, `${noise(300, 190, '#f8eed6', '#dcc48c', '.012 .02', 4, 1.5, -0.62)}<g stroke="#b08a4c" stroke-width=".7" opacity=".45">${times(16, (i) => { const a = (i * Math.PI) / 8; return `<path d="M258 62l${(Math.cos(a) * 340).toFixed(1)} ${(Math.sin(a) * 340).toFixed(1)}"/>` })}</g><g opacity=".3">${points(258, 62, 21, 8, '#fff3d6', '#8a6a34')}${points(258, 62, 33, 4, '#fff3d6', '#6d5026')}<circle cx="258" cy="62" r="25" fill="none" stroke="#6d5026"/></g>`)} right top / cover; }
  ${buttons(46, 46, 0, () => `<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dd92"/><stop offset=".5" stop-color="${BRASS}"/><stop offset="1" stop-color="#8a5f1b"/></linearGradient></defs><circle cx="23" cy="23" r="22.500" fill="url(#b)"/><circle cx="23" cy="23" r="22" fill="none" stroke="#7a5518"/><circle cx="23" cy="23" r="17.500" fill="#1f6468" stroke="#7a5518"/>${times(32, (i) => `<path d="M23 ${i % 8 ? 2.6 : 1.8}v${i % 8 ? 2 : 3.2}" stroke="#5d3f10" stroke-width="${i % 8 ? 0.8 : 1.6}" transform="rotate(${i * 11.25} 23 23)"/>`)}`)}
  & .round .icon { width: 20px; height: 20px; } & .needle { height: 30px; width: 11px; }
  ${book(SEPIA, `height: 46px; border-radius: 4px; border: 3px solid ${BRASS}; background: #f8eed6; box-shadow: inset 0 0 0 1.5px ${SEPIA}, 0 0 0 1px #7a5518;`)}`,
}))
