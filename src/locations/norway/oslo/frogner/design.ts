import { defineDesign } from '@/core/types'
import { book, buttons, noise, svg, times } from '@/ui/patterns'

// Vigeland’s people in granite, hand in hand, and bronze gone green.
const man = (x: number, s: number, up: number) => `<g transform="translate(${x} 64) scale(${s})"><circle cx="0" cy="-38" r="5.5"/><path d="M-6 -31Q0 -34 6 -31L7 -14L5 0H1L0 -13L-1 0H-5L-7 -14z"/><path d="M-6 -30L-17 ${-20 - up}M6 -30L17 ${-20 - up}" stroke-width="4.6" stroke-linecap="round"/></g>`
export default defineDesign(() => ({
  about: 'The people in Vigeland’s park, who stand there hand in hand in all weathers. They are granite. The buttons are bronze, which turns green when it has been out in the rain for long enough.',
  band: svg(272, 72, `<rect width="272" height="72" fill="#c9dbe0"/><path d="M0 40Q34 26 68 38T136 34T204 38T272 40V72H0z" fill="#7fa06a"/><g fill="#a9a49a" stroke="#a9a49a">${times(8, (i) => man(17 + i * 34, i % 3 === 1 ? 0.78 : 1, i % 2 ? 6 : -4))}</g><path d="M124 64L128 6Q136 0 144 6L148 64z" fill="#bdb8ad"/><path d="${times(8, (r) => `M${127 - r * 0.3} ${12 + r * 6.5}q4.5 5 9 0t9 0`)}" fill="none" stroke="#7d786e" stroke-width="2"/><path d="M0 72V62H272V72z" fill="#8f8a80"/><path d="M0 62H272" stroke="#c9c4b8" stroke-width="2"/>`),
  paper: '#fafaf6',
  pen: '#2f5a4c',
  accent: '#7a4a1c',
  stamp: '#4d7f6d',
  blank: `<path d="M14 42h20v-8H14zM17 34v-6h14v6M11 42h26M20 28v-3h8v3"/>`,
  north: '#c4472e',
  south: '#2f3f39',
  css: `
  ${buttons(46, 46, 0, (i) => `<defs><clipPath id="c"><path d="M14 1H32L45 14V32L32 45H14L1 32V14z"/></clipPath></defs><g clip-path="url(#c)">${noise(46, 46, '#c3beb3', '#8d877b', '.4', i + 3, 2.2, -1)}</g><path d="M14 1H32L45 14V32L32 45H14L1 32V14z" fill="none" stroke="#eceae2" stroke-width="1.6"/><circle cx="23" cy="23" r="17.5" fill="#e4e2d8" stroke="#3f7a68" stroke-width="4"/><path d="${times(8, (k) => { const a = k * Math.PI / 4; return `M${(23 + 17.5 * Math.cos(a)).toFixed(1)} ${(23 + 17.5 * Math.sin(a)).toFixed(1)}h.1` })}" stroke="#6fb09a" stroke-width="6" stroke-linecap="round"/>`)}
  & .round { color: #244a3e; } & .needle { height: 27px; width: 11px; }
  ${book('#23382f', `padding: 0 25px; background: ${svg(200, 46, noise(200, 46, '#cdc8bd', '#969084', '.35', 7, 2, -1.1))} 0 0 / 200px 100%; box-shadow: inset 0 0 0 1.5px #eceae2, inset 9px 0 0 #3f7a68, inset -9px 0 0 #3f7a68, inset 10.5px 0 0 #244a3e, inset -10.5px 0 0 #244a3e;`)}`,
}))
