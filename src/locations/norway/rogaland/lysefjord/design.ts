import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// The Pulpit Rock, with somebody sitting on the edge, and the stone that got stuck.
export default defineDesign(() => ({
  about: 'The Pulpit Rock, 604 metres straight above the fjord, with somebody sitting on the edge. One of the buttons is Kjeragbolten, the boulder that got stuck in a crack.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#c4dae6"/><path d="M60 72L74 30L100 22L130 34L160 26L196 36L214 72z" fill="#9db3bf"/><path d="M0 72V14H70L74 17L70 24L73 40L66 72z" fill="#8a8378"/><path d="M0 14H70L74 17L70 24L38 21L0 24z" fill="#b8b1a3"/><path d="M58 24L56 72M40 23L42 72M18 25L16 72" stroke="#655f56" stroke-width="2"/><path d="M290 72V20L226 18L218 26L224 44L216 72z" fill="#7a7469"/><path d="M290 20L226 18L218 26L252 25L290 28z" fill="#a9a294"/><path d="M240 27L238 72M262 27L265 72" stroke="#58534b" stroke-width="2"/><path d="M66 60H222V72H66z" fill="#1c5f74"/><path d="M80 66h24M150 69h30M190 64h14" stroke="#9fd0dc" stroke-width="1.8"/><path d="M122 64h34l-5 6h-24zM128 64v-4h20v4z" fill="#fff"/><circle cx="66" cy="4" r="2.6" fill="#c4362a"/><path d="M66 7V13L71 14V20" stroke="#c4362a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 14V6M38 14V7" stroke="#2f5a80" stroke-width="3.2" stroke-linecap="round"/><circle cx="30" cy="3.5" r="2" fill="#e9c9a0"/><circle cx="38" cy="4.5" r="2" fill="#e9c9a0"/>`),
  paper: 'linear-gradient(#fcfcfa, #eef2f3)',
  pen: '#4a463e',
  accent: '#1a6177',
  stamp: '#6f695e',
  blank: `<path d="M6 42V12h19l2 4-3 4 1 22M42 42V20l-6 2 1 20M25 12h4"/>`,
  north: '#ff8f6a',
  south: '#fff',
  css: `
  ${buttons(46, 54, 11, (i) => (i === 2 ? `<path d="M0 6L9 8L7 22L10 38L6 54H0zM46 4L38 7L40 24L36 40L40 54H46z" fill="#8a8378"/><path d="M0 6L9 8L8.5 11L0 10zM46 4L38 7L38.5 10L46 8z" fill="#c4bdae"/><defs><radialGradient id="k" cx=".4" cy=".25" r=".9"><stop stop-color="#8f887b"/><stop offset="1" stop-color="#4a463e"/></radialGradient></defs><path d="M23 13Q38 13 41 29Q43 47 25 49Q6 50 5 32Q5 14 23 13z" fill="url(#k)"/>` : `<defs><linearGradient id="r" x2="1" y2=".6"><stop stop-color="#7d766a"/><stop offset="1" stop-color="#544f46"/></linearGradient></defs><path d="M2 14H44L45 18L42 23L44 36L41 54H5L3 40L5 26z" fill="url(#r)"/><path d="M2 14H44L45 18L42 21L22 19L4 21z" fill="#c4bdae"/><path d="M9 22L8 54M38 22L37 53" stroke="#3f3b34" stroke-width="1.3" opacity=".7"/>${i === 0 ? '<circle cx="36" cy="3" r="2.6" fill="#c4362a"/><path d="M36 6V12.5L43 13.5V20" stroke="#c4362a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : i === 1 ? '<circle cx="12" cy="2.5" r="2.2" fill="#e9c9a0"/><path d="M12 6V13M12 7L18 3" stroke="#2f5a80" stroke-width="3" stroke-linecap="round"/>' : '<path d="M8 13Q8 8 12 8H16L18 5L20 9L18 11V13" fill="#6b4a2c" stroke="#6b4a2c" stroke-linejoin="round"/>'}`))}
  & .needle { height: 27px; width: 11px; }
  ${book('#fff', `background: linear-gradient(#c4bdae 6px, #0000 6px), repeating-linear-gradient(94deg, #0000 0 44px, #3f3b3499 44px 45.5px), linear-gradient(#7d766a, #544f46); clip-path: polygon(0 0, 100% 0, calc(100% - 3px) 30%, 100% 60%, calc(100% - 4px) 100%, 3px 100%, 0 70%, 4px 40%);`)}`,
}))
