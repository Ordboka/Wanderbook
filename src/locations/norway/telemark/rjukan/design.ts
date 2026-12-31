import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The mirrors that send the sun down into the valley, and the power stations.
export default defineDesign(() => ({
  about: 'The three mirrors on the mountain that send the sun down to the town in winter, and the big power station at Vemork. The buttons are the sun, which Rjukan does not take for granted.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#27405a"/><path d="M0 0H290V8L220 20L145 14L70 20L0 8z" fill="#8fc0dc"/><path d="M0 72V2L34 6L62 20L96 60L100 72zM290 72V4L252 8L226 22L194 60L190 72z" fill="#16222e"/><path d="M0 2L34 6L40 9L20 12L0 10zM290 4L252 8L247 11L270 14L290 11z" fill="#e9f1f5"/><path d="M52 12L132 62H172L66 8z" fill="#ffe39a" opacity=".6"/><g fill="#eaf6fb" stroke="#0d161e" stroke-width="1.4"><path d="M44 3l9 -2l2 9l-9 2zM56 6l9 -2l2 9l-9 2zM68 10l9 -2l2 9l-9 2z"/></g><path d="M58 0l4 -4M90 2l6 -2" stroke="#ffd34d" stroke-width="2"/><path d="M96 72V62H196V72z" fill="#33506a"/><ellipse cx="152" cy="65" rx="24" ry="4" fill="#ffe9a8"/>${[134, 142, 151, 160, 168].map((x) => `<circle cx="${x}" cy="54" r="2.2" fill="#f0c9a0"/><path d="M${x} 57V64" stroke="#c4472e" stroke-width="3.4" stroke-linecap="round"/>`).join('')}<path d="M206 58V34H278V58z" fill="#c9b28a"/><path d="M203 31H281V35H203z" fill="#8a7448"/><path d="${times(7, (i) => `M${210 + i * 9.5} 54V42a3 3 0 0 1 6 0V54z`)}" fill="#ffd97a"/><path d="M236 31V24H248V31z" fill="#c9b28a"/><path d="M276 34L290 14M270 32L288 8" stroke="#8b9aa8" stroke-width="2.6"/>${times(5, (i) => `<path d="M${8 + i * 15} ${66 - i}v-8l5 -4l5 4v8z" fill="#8f3a2c"/><path d="M${11 + i * 15} ${60 - i}h4v3h-4z" fill="#ffd97a"/>`)}`),
  paper: 'radial-gradient(120% 120% at 100% 0, #fff6d8, #fcfaf2 50%)',
  pen: '#27405a',
  accent: '#8a5a08',
  stamp: '#27405a',
  blank: `<path d="M10 12h28v18H10zM24 30v12M16 42h16M10 21h28M24 12v18"/>`,
  face: 'Federo',
  weight: 400,
  north: '#c4361e',
  south: '#3a2a10',
  css: `
  ${buttons(46, 46, 0, () => `<path d="${times(16, (i) => { const a = i * Math.PI / 8, p = (r: number, t: number) => `${(23 + r * Math.cos(t)).toFixed(1)} ${(23 + r * Math.sin(t)).toFixed(1)}`; return `M${p(15, a - 0.2)}L${p(i % 2 ? 19.5 : 23, a)}L${p(15, a + 0.2)}z` })}" fill="#ffc52e" stroke="#c98a10" stroke-width=".7"/><defs><linearGradient id="m" x2="1" y2="1"><stop stop-color="#fffbe6"/><stop offset=".5" stop-color="#ffe28a"/><stop offset="1" stop-color="#f5bd3a"/></linearGradient></defs><circle cx="23" cy="23" r="16" fill="url(#m)" stroke="#c98a10" stroke-width="1.4"/>`)}
  & .round { color: #3a2a10; } & .needle { height: 27px; width: 11px; }
  ${book('#ffe7a8', `padding: 0 22px; background: linear-gradient(90deg, #e0ac3a 2px, #0000 2px 5px, #e0ac3a 5px 6px, #0000 6px calc(100% - 6px), #e0ac3a 0 calc(100% - 5px), #0000 0 calc(100% - 2px), #e0ac3a 0), linear-gradient(#e0ac3a 2px, #0000 2px calc(100% - 2px), #e0ac3a 0), #1b2b3a; clip-path: polygon(0 10px, 5px 10px, 5px 5px, 10px 5px, 10px 0, calc(100% - 10px) 0, calc(100% - 10px) 5px, calc(100% - 5px) 5px, calc(100% - 5px) 10px, 100% 10px, 100% calc(100% - 10px), calc(100% - 5px) calc(100% - 10px), calc(100% - 5px) calc(100% - 5px), calc(100% - 10px) calc(100% - 5px), calc(100% - 10px) 100%, 10px 100%, 10px calc(100% - 5px), 5px calc(100% - 5px), 5px calc(100% - 10px), 0 calc(100% - 10px));`)}`,
}))
