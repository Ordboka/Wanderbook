import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The whales of Andenes, and Sortland, the blue town.
const tail = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0Q-4 -10 -3 -16Q-14 -16 -20 -28Q-10 -27 0 -20Q10 -27 20 -28Q14 -16 3 -16Q4 -10 4 0z" fill="#1d3242"/><path d="M-14 2q7 -5 14 0t14 0" fill="none" stroke="#fff" stroke-width="2.4"/></g>`
export default defineDesign(() => ({
  about: 'The tails of sperm whales on their way down for squid, and Sortland, the town that painted itself blue. The buttons are whales that have just said goodbye.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#cde4ee"/><path d="M0 44L26 22L44 34L72 14L96 36L130 20L160 38L196 16L226 36L252 24L280 44V50H0z" fill="#8aa9bd"/>${times(7, (i) => { const x = 96 + i * 13, y = 36 - ((i * 3) % 4) * 2; return `<path d="M${x} 52V${y}l5.5 -5.5l5.5 5.5V52z" fill="${['#1f5fa8', '#3f8fce', '#17437c', '#6fb1df'][(i * 3) % 4]}"/><path d="M${x + 2.5} ${y + 3}h2.5v3h-2.5zM${x + 6.5} ${y + 3}h2.5v3h-2.5zM${x + 4} ${y + 9}h3v3h-3z" fill="#fff6cf"/>` })}<rect y="50" width="280" height="22" fill="#1e6a93"/><path d="M90 52Q140 46 196 52z" fill="#5f7f58"/>${tail(44, 62, 1.1)}${tail(232, 60, 0.95)}<path d="M126 66Q136 56 156 58Q170 60 176 66z" fill="#1d3242"/><path d="M142 57q-1 -8 -7 -10M142 57q1 -9 7 -11" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M118 67q8 -4 16 0t16 0t16 0t16 0M4 68h18M80 64h20M196 67h14" fill="none" stroke="#b9e1ef" stroke-width="2"/>`),
  paper: 'linear-gradient(#fbfdfe, #e9f3f8)',
  pen: '#17437c',
  accent: '#1a5c8a',
  stamp: '#1f5fa8',
  blank: `<path d="M6 38q4-4 8 0t8 0 8 0 8 0 6 0M10 32q14-7 28 0M24 24V12M24 12q-6-7-10-2M24 12q6-7 10-2"/>`,
  north: '#ffb14d',
  south: '#fff',
  css: `
  ${buttons(46, 54, 21, () => `<path d="M19 24Q20 18 19.5 15Q9 14 4 1Q15 2 23 9Q31 2 42 1Q37 14 26.5 15Q26 18 27 24z" fill="#1d3242"/><defs><radialGradient id="s" cx=".4" cy=".3"><stop stop-color="#3f9ac4"/><stop offset="1" stop-color="#12466b"/></radialGradient></defs><path d="M3 28Q8 22 14 22T23 22T32 22T43 28A20.5 18 0 1 1 3 28z" fill="url(#s)"/><path d="M3 26q5 -6 10 -2t10 0t10 0t10 2" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`)}
  & .needle { height: 25px; width: 11px; }
  ${book('#fff', `border-radius: 24px 40px 30px 20px / 22px 26px 20px 20px; margin-right: 17px; background: radial-gradient(circle at 10px 19px, #fff 0 1.5px, #0000 2.2px), repeating-linear-gradient(#0000 0 2px, #1d324266 2px 3px) 0 100% / 100% 7px no-repeat, linear-gradient(#0000 calc(100% - 7px), #c9dbe4 0), linear-gradient(#35566c, #1d3242); &::after { content: ''; position: absolute; left: calc(100% - 7px); top: 3px; width: 24px; height: 34px; background: ${svg(24, 34, '<path d="M0 12Q8 14 11 13Q10 4 23 0Q24 9 18 16Q24 24 22 33Q11 29 11 20Q6 24 0 26z" fill="#2b495d"/>')}; }`)}`,
}))
