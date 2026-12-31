import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The ore train from Kiruna, one wagon after the other.
const wagon = (x: number) => `<path d="M${x + 2} 46Q${x + 6} 38 ${x + 12} 41Q${x + 17} 34 ${x + 23} 40Q${x + 28} 37 ${x + 32} 46z" fill="#3b2a26"/><path d="M${x} 45H${x + 34}L${x + 30} 61H${x + 4}z" fill="#58728a"/><path d="M${x + 9} 46V60M${x + 17} 46V60M${x + 25} 46V60" stroke="#3a4d60" stroke-width="1.5"/><circle cx="${x + 9}" cy="63" r="3.5" fill="#1d242b"/><circle cx="${x + 25}" cy="63" r="3.5" fill="#1d242b"/>`
export default defineDesign(() => ({
  about: 'The ore train. It brings iron ore from Kiruna in Sweden down to the harbour in Narvik, which never freezes. The buttons are its wagons, filled to the top.',
  band: svg(296, 72, `<rect width="296" height="72" fill="#b9cfe0"/><path d="M0 46L30 22L52 34L84 12L104 26L128 6L150 30L180 18L214 36L250 14L296 46V66H0z" fill="#6f869d"/><path d="M84 12L94 19L86 26L78 20L70 24zM128 6L138 17L130 24L122 18L114 20zM250 14L262 23L250 28L240 24zM30 22L38 27L28 32L20 30zM180 18L190 24L178 28L170 23z" fill="#fff"/><path d="M0 72V64H296V72z" fill="#eef3f7"/><path d="M0 67H296" stroke="#4b3a30" stroke-width="2.2"/><path d="M4 62V40Q4 36 8 36H34L42 46V62z" fill="#d8691f"/><path d="M26 40h7l5 7H26z" fill="#22303c"/><path d="M4 52H42V55H4z" fill="#fff"/><circle cx="12" cy="63" r="3.5" fill="#1d242b"/><circle cx="34" cy="63" r="3.5" fill="#1d242b"/>${times(6, (i) => wagon(46 + i * 40))}`),
  paper: 'linear-gradient(#fcfcfb, #eef2f5)',
  pen: '#32506b',
  accent: '#a34812',
  stamp: '#58728a',
  blank: `<path d="M7 16h34l-4 18H11zM4 41h40M7 21h33M18 16l1 18M30 16l-1 18"/><circle cx="15" cy="38" r="3"/><circle cx="33" cy="38" r="3"/>`,
  face: 'Stardos Stencil',
  size: '22px',
  north: '#ff9a4d',
  south: '#fff',
  css: `
  ${buttons(46, 54, 3, (i) => `<path d="M3 16Q6 9 11 10Q13 4 19 6Q24 -1 30 5Q36 4 37 10Q42 10 43 16z" fill="#4a332c"/><path d="M11 12l3 -2M22 7l3 -1M32 10l3 1M18 12l2 -1" stroke="#8d6a5c" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="48" r="5.5" fill="#232b33"/><circle cx="34" cy="48" r="5.5" fill="#232b33"/><circle cx="12" cy="48" r="2" fill="#9fb0bf"/><circle cx="34" cy="48" r="2" fill="#9fb0bf"/><path d="M1 15H45L40 46H6z" fill="${['#4c6a86', '#7a3f2a', '#3f5d63', '#5b5f6b'][i]}"/><path d="M0 14.5H46V18.5H0z" fill="#93a9bb"/><path d="M6 21L9.5 45M40 21L36.5 45" stroke="#0004" stroke-width="2"/>`)}
  & .needle { height: 27px; width: 11px; }
  ${book('#fff', `height: 54px; padding-top: 7px; padding-bottom: 5px; background: ${svg(26, 12, '<circle cx="13" cy="6" r="5.5" fill="#232b33"/><circle cx="13" cy="6" r="2" fill="#9fb0bf"/>')} 50% 100% / 26px 12px round no-repeat, ${svg(30, 14, '<path d="M0 14Q3 5 8 7Q13 0 19 5Q26 4 30 14z" fill="#4a332c"/>')} 0 0 / 30px 10px round no-repeat, linear-gradient(#0000 8px, #93a9bb 8px 11px, #4c6a86 11px calc(100% - 6px), #0000 0);`)}`,
}))
