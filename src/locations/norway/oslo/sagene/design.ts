import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The red mills by the waterfall, with the light on for the night shift.
export default defineDesign(() => ({
  about: 'The red mills by the waterfall on the Akerselva. The river did the work, and then the factory girls did. The buttons are factory windows with the light on for the night shift.',
  band: svg(290, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#6f86a3"/><stop offset="1" stop-color="#f0cfa8"/></linearGradient></defs><rect width="290" height="72" fill="url(#s)"/>${([[0, 78, 18], [82, 46, 28], [186, 60, 14], [248, 42, 26]] as [number, number, number][]).map(([x, w, y], b) => `<path d="M${x} 62V${y}H${x + w}V62z" fill="${b % 2 ? '#8f3424' : '#a8432e'}"/><path d="M${x - 1} ${y - 3}H${x + w + 1}V${y + 1}H${x - 1}z" fill="#5b2318"/><path d="${times(Math.floor(w / 13), (c) => times(Math.floor((58 - y) / 14), (r) => `M${x + 4 + c * 13} ${y + 14 + r * 14}v-6a3.5 3.5 0 0 1 7 0v6z`))}" fill="#ffd98a" stroke="#5b2318" stroke-width=".9"/>`).join('')}<path d="M54 15L56 -2H64L66 15zM230 11L232 0H239L241 11z" fill="#8f3424"/><path d="M60 0Q74 4 84 0M236 2Q246 8 262 4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M130 62V34Q150 28 184 34V62z" fill="#6d665c"/><path d="M134 34Q158 30 180 34L184 64H128z" fill="#e4f3f6"/><path d="M140 34L137 62M150 33L148 62M160 33V62M170 33L173 62" stroke="#8fc0cf" stroke-width="2.4"/><path d="M0 72V60H290V72z" fill="#2f6474"/><path d="M116 62q8 -6 14 0t14 0t14 0t14 0t14 0t14 0" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M10 67h30M60 65h20M216 67h36" stroke="#ffd98a" stroke-width="1.7" opacity=".8"/>`),
  paper: '#fdf9f1',
  pen: '#7a2a1a',
  accent: '#8c3a12',
  stamp: '#2f6474',
  blank: `<path d="M6 24l4-5 4 5 4-5 4 5 4-5 4 5 4-5v13H6zM34 19q9 0 9 6t-9 7M38 24v3"/>`,
  north: '#b3231b',
  south: '#4a2418',
  css: `
  ${buttons(46, 54, 10, () => `<path d="M2 53V23A21 21 0 0 1 44 23V53z" fill="#a8432e"/><path d="M2 30H44M2 38H44M2 46H44M3 22H43M8 14H38M5 30V38M10 22V30M5 46V53M41 30V38M36 22V30M41 46V53M23 2V8M13 5L16 10M33 5L30 10M5 13L10 16M41 13L36 16" stroke="#e9c9b0" stroke-width=".9" opacity=".75"/><defs><radialGradient id="l"><stop stop-color="#fff3c4"/><stop offset="1" stop-color="#ffc861"/></radialGradient></defs><path d="M8 47V24A15 15 0 0 1 38 24V47z" fill="url(#l)" stroke="#5b2318" stroke-width="2"/><path d="M5 47H41V50.5H5z" fill="#e9dcc8" stroke="#5b2318" stroke-width=".7"/>`)}
  & .round { color: #4a2012; } & .needle { height: 31px; }
  ${book('#fff', `background: linear-gradient(#5b2318 0 0) 50% 50% / calc(100% - 14px) 28px no-repeat, ${svg(20, 16, '<rect width="20" height="16" fill="#a8432e"/><path d="M0 .5H20M0 8.5H20M5 0V8M15 8V16" stroke="#e9c9b0" stroke-width="1"/>')} 0 0 / 20px 15.33px;`)}`,
}))
