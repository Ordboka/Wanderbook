import { defineDesign } from '@/core/types'
import { book, buttons, noise, svg, times } from '@/ui/patterns'

const BLUE = '#1f3f77', GOLD = '#d3a13a', star = (x: number, y: number, r: number) => `<path d="M${times(10, (i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r * 0.42 : r; return `${i ? 'L' : ''}${(x + Math.cos(a) * k).toFixed(2)} ${(y + Math.sin(a) * k).toFixed(2)}` })}z"/>`

// Marble, a Greek key and coins of two metals. Countries without a design of their own have this one too.
export default defineDesign(() => ({
  about: 'The band is a Greek key, a line that turns in on itself and goes on without a break. It has run around temples and vases since ancient Greece. The buttons are coins made of two metals, like the euro.',
  band: svg(60, 72, `<rect width="60" height="72" fill="${BLUE}"/><path d="M0 0h60v6H0zM0 66h60v6H0z" fill="${GOLD}"/><path d="M0 57H60M5 57V16H50V46H20V31H36" fill="none" stroke="#f6e7bd" stroke-width="6"/>`),
  tall: 0.42,
  paper: '#fbfaf5',
  pen: BLUE,
  accent: '#8a5a10',
  stamp: '#3f6ea8',
  face: 'Alegreya',
  north: BLUE,
  south: '#a98a4a',
  css: `
  & .plate:first-child { background: ${svg(300, 190, `${noise(300, 190, '#fbfaf5', '#c9ccd2', '.006 .021', 11, 2.4, -1.12)}<path d="M-5 150C60 120 90 160 150 118S250 70 305 84M120 200c20-40 70-40 100-86s50-30 90-60" fill="none" stroke="#b9bcc4" stroke-width="1" opacity=".5"/>`)} center / cover; }
  & h1 { letter-spacing: .01em; }
  ${buttons(46, 46, 0, () => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc90"/><stop offset=".55" stop-color="${GOLD}"/><stop offset="1" stop-color="#a27220"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cdd1d8"/></linearGradient></defs><circle cx="23" cy="23" r="22.500" fill="url(#g)" stroke="#8d6219"/><g fill="#8d6219">${times(12, (i) => star(23 + 18.9 * Math.sin((i * Math.PI) / 6), 23 - 18.9 * Math.cos((i * Math.PI) / 6), 2.3))}</g><circle cx="23" cy="23" r="15.500" fill="url(#s)" stroke="#9a7a3c"/>`)}
  & .round { color: ${BLUE}; } & .round .icon { width: 19px; height: 19px; } & .needle { height: 27px; width: 10px; }
  ${book(BLUE, `height: 46px; padding-top: 5px; padding-bottom: 5px; border: solid ${GOLD}; border-width: 3px 0; background: linear-gradient(90deg, ${BLUE} 5px, #0000 5px calc(100% - 5px), ${BLUE} 0), #fbfaf5;`)}`,
}))
