import { defineDesign } from '@/core/types'
import { svg, times } from '@/ui/patterns'

// Copper, which the town was built on: the church and the slag heaps, hammered into a plate.
const house = (x: number, w: number, y: number) => `<path d="M${x} 60V${y + 8}l${w / 2}-8 ${w / 2} 8V60z"/><path d="M${x + w * 0.22} ${y + 13}h4v5h-4zM${x + w * 0.6} ${y + 13}h4v5h-4z" fill="#f3b98d"/>`

export default defineDesign(() => ({
  about: 'The church, the slag heaps and the two crossed hammers of the miners, beaten into a plate of copper. Copper is what the town was built on. The buttons are copper as well.',
  band: svg(288, 72, `<defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="#f0ac7d"/><stop offset=".5" stop-color="#c8703f"/><stop offset="1" stop-color="#a65228"/></linearGradient></defs><rect width="288" height="72" fill="url(#c)"/>
    <g fill="#ffd9b8" opacity=".25">${times(70, (i) => `<ellipse cx="${(i * 41) % 288}" cy="${8 + ((i * 23) % 56)}" rx="5" ry="3.5"/>`)}</g>
    <path d="M150 60l24-21 13 6 17-15 34 30zM238 60l16-12 14 5 12-6 8 6v7z" fill="#8a4120" opacity=".7"/>
    <g fill="#6a2c12">${house(6, 26, 38)}${house(35, 22, 41)}<path d="M68 60V26l1-3h3l-2-3h2l4-13 4 13h2l-2 3h3l1 3v14h26l8 9v11z"/><path d="M74 28h4v6h-4zM92 46h4v7h-4zM102 46h4v7h-4z" fill="#f3b98d"/><path d="M76 3v6M74 5h4" stroke="#6a2c12" stroke-width="1.2"/>${house(124, 24, 40)}${house(258, 26, 39)}</g>
    <g stroke="#6a2c12" stroke-width="3.2" stroke-linecap="round"><path d="M206 25l17-15M223 25L206 10"/><path d="M202 14l8-8M219 6l8 8" stroke-width="5"/></g>
    <path d="M0 60h288" stroke="#6a2c12" stroke-width="2"/><path d="M0 6h288M0 66h288" stroke="#ffd9b8" stroke-opacity=".5"/><g fill="#7a3717">${times(12, (i) => `<circle cx="${12 + i * 24}" cy="66" r="2.2"/>`)}</g>`),
  paper: '#fdf7f1',
  pen: '#7a3717',
  accent: '#a14a20',
  stamp: '#3f8f7f',
  blank: `<path d="M8 22h26v18H8zM8 22l5-6h26l-5 6M39 16v18l-5 6M14 29h14M21 26v6"/><path d="M15 16V9M33 16V9"/>`,
  north: '#b3201c',
  south: '#5a2a12',
  css: `
  & .round, & .book { color: #4a1f0c; background: radial-gradient(circle at 6px 6px, #ffe3c960 0 2px, #0000 4px) 0 0 / 11px 11px, radial-gradient(circle at 3px 9px, #7a371730 0 2px, #0000 4px) 0 0 / 13px 13px, linear-gradient(145deg, #ffd0a8, #d5834f 45%, #eba877 62%, #a95a2e); box-shadow: inset 0 0 0 1.5px #ffdcbd, inset 0 0 0 3px #8a4522; }
  & .round { border-radius: 50%; }
  & .book { border-radius: 5px; padding: 0 24px; & span:not(.icon) { color: #4a1f0c; } }
  & .book::before { content: ''; position: absolute; inset: 9px; background: radial-gradient(circle, #7a3717 0 2px, #0000 2.5px) 0 0 / 5px 5px no-repeat, radial-gradient(circle, #7a3717 0 2px, #0000 2.5px) 100% 0 / 5px 5px no-repeat, radial-gradient(circle, #7a3717 0 2px, #0000 2.5px) 0 100% / 5px 5px no-repeat, radial-gradient(circle, #7a3717 0 2px, #0000 2.5px) 100% 100% / 5px 5px no-repeat; }`,
}))
