import { defineDesign } from '@/core/types'
import { book, buttons, spruce, svg, times } from '@/ui/patterns'

// A river of salmon running down to a town of guitars, so the river has six strings.
const salmon = (x: number, y: number, r: number, s: number) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-22 0Q-8 -11 10 -8Q20 -6 25 0Q20 6 10 7Q-8 9 -22 0z" fill="#e8806a"/><path d="M-22 0Q-8 -11 10 -8Q20 -6 25 0Q0 -3 -22 0z" fill="#7d8f9c"/><path d="M-19 0L-31 -8L-28 0L-31 8zM0 -9L4 -15L9 -8zM-4 6L-2 12L4 7z" fill="#5f7280"/><circle cx="19" cy="-2" r="1.5" fill="#111"/><path d="M-8 -5h.1M-2 -6h.1M4 -5h.1M9 -5h.1M-13 -3h.1" stroke="#33424c" stroke-width="2" stroke-linecap="round"/></g>`
export default defineDesign(() => ({
  about: 'Salmon jumping in the river Namsen. The lines in the water are strings, because the river ends in Namsos, a town of rock bands. The buttons are plectrums, and the Wanderbook is the neck of a guitar.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#d3e6d8"/>${times(14, (i) => spruce(i * 20 + 10, 40, 24 + ((i * 7) % 4) * 4, i % 2 ? '#5d8a68' : '#7aa381'))}<rect y="38" width="280" height="34" fill="#1d6070"/>${times(6, (i) => `<path d="M0 ${42.5 + i * 5.4}Q17.5 ${40.5 + i * 5.4} 35 ${42.5 + i * 5.4}T70 ${42.5 + i * 5.4}T105 ${42.5 + i * 5.4}T140 ${42.5 + i * 5.4}T175 ${42.5 + i * 5.4}T210 ${42.5 + i * 5.4}T245 ${42.5 + i * 5.4}T280 ${42.5 + i * 5.4}" fill="none" stroke="#f0e0b0" stroke-width="${1 + i * 0.25}"/>`)}${salmon(56, 26, -28, 1)}${salmon(150, 22, 4, 1.1)}${salmon(238, 30, 34, 0.95)}<path d="M30 44q3 -8 -3 -11M36 44q1 -7 4 -9M254 50q4 -7 9 -8M248 49q0 -8 3 -12" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`),
  paper: 'linear-gradient(#fdfcf6, #eef5f2)',
  pen: '#1a5361',
  accent: '#a83e26',
  stamp: '#3f7a5a',
  blank: `<path d="M20 30q-9 0-9 7t10 7q8 0 9-7 0-4-3-7l-1-4zM23 28L36 7M36 7l4-3M33 5l6 4"/>`,
  north: '#ffd97a',
  south: '#fff',
  css: `
  ${buttons(46, 50, -8, (i) => { const [a, b] = [['#e0725a', '#a83e2c'], ['#8a5226', '#3f2010'], ['#2f8a94', '#0f4c58'], ['#3a434b', '#14191d']][i]; return `<defs><radialGradient id="p" cx=".35" cy=".25" r=".95"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><path d="M23 49Q17 49 12 41Q1 25 1 13Q1 1 23 1T45 13Q45 25 34 41Q29 49 23 49z" fill="url(#p)"/><path d="M6 13Q8 5 22 5" fill="none" stroke="#fffb" stroke-width="2" stroke-linecap="round"/><path d="M23 45Q18 45 14.5 39Q4.5 24 4.5 14" fill="none" stroke="#fff3" stroke-width="1.5"/>` })}
  & .needle { height: 31px; }
  ${book('#fff', `border-radius: 4px; background: radial-gradient(circle 2.6px at 9px 50%, #f4efe0 90%, #0000), radial-gradient(circle 2.6px at calc(100% - 9px) 50%, #f4efe0 90%, #0000), linear-gradient(#0000 4px, #f0e0b0 4px 5px, #0000 5px 9px, #f0e0b0 9px 10.5px, #0000 10.5px calc(100% - 11px), #f0e0b0 0 calc(100% - 9px), #0000 0 calc(100% - 6px), #f0e0b0 0 calc(100% - 3.5px), #0000 0), repeating-linear-gradient(90deg, #0000 0 38px, #cfd6d826 38px 40px), linear-gradient(#4a2c1c, #311a10); padding: 0 20px;`)}`,
}))
