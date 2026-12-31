import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Apple blossom at the bottom and snow at the top, and the apples in between.
const bloom = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${(x * 7) % 72})">${times(5, (i) => `<ellipse cx="0" cy="-5.5" rx="4.2" ry="5.2" fill="${i % 2 ? '#fff' : '#fde3ea'}" stroke="#f0a9bd" stroke-width=".8" transform="rotate(${i * 72})"/>`)}<circle r="2.4" fill="#f0c24a"/></g>`
export default defineDesign(() => ({
  about: 'Apple blossom at the bottom and snow at the top. In May you can see both at once. The buttons are the apples that come out of it in the autumn, and the Wanderbook is the crate.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#a9d3ea"/><path d="M0 40L36 14L60 26L96 6L130 28L164 12L200 28L236 8L280 40V56H0z" fill="#7096ad"/><path d="M36 14L46 19L34 26L26 22zM96 6L112 17L100 22L92 16L80 18zM164 12L178 18L164 24L152 19zM236 8L252 20L238 22L230 16L222 19z" fill="#fff"/><path d="M0 46Q50 36 100 44T200 40T280 46V58H0z" fill="#6f9f58"/><rect y="54" width="280" height="18" fill="#2f7f98"/><path d="M20 62h20M150 60h24M220 64h26" stroke="#bfe5ee" stroke-width="1.7"/><path d="M0 60Q40 50 76 58T150 52T220 60T280 60" fill="none" stroke="#6b4a30" stroke-width="4"/><path d="M40 55Q50 42 64 40M112 56Q118 68 134 68M176 54Q186 40 204 40M236 60Q244 70 258 69" fill="none" stroke="#6b4a30" stroke-width="2.6"/>${([[12, 57], [30, 53], [52, 44], [66, 39], [84, 58], [104, 54], [122, 65], [138, 67], [152, 51], [170, 53], [188, 44], [206, 39], [222, 60], [246, 67], [262, 60]] as [number, number][]).map(([x, y], i) => `<path d="M${x + 6} ${y + 2}q8 -4 10 3q-7 4 -10 -3z" fill="#7fb04a"/>${bloom(x, y, 0.9 + (i % 3) * 0.15)}`).join('')}`),
  paper: 'linear-gradient(#fffdfb, #fdf1f3)',
  pen: '#8f2338',
  accent: '#3f6b22',
  stamp: '#b03a52',
  blank: `<path d="M8 22h32l-4 18H12zM9 28h30M11 34h26M15 22l1 18M24 22v18M33 22l-1 18M8 22l4-4h24l4 4"/>`,
  north: '#ffe9a8',
  south: '#fff',
  css: `
  ${buttons(46, 54, 11, (i) => { const [a, b] = [['#e0443a', '#8a1020'], ['#7fae34', '#3d6b16'], ['#c9303f', '#7a0f22'], ['#e07a3a', '#a02a18']][i]; return `<path d="M23 14Q22 6 26 1" fill="none" stroke="#5b3a1e" stroke-width="3" stroke-linecap="round"/><path d="M26 9Q30 0 42 2Q39 12 26 9z" fill="#5f9a34"/><defs><radialGradient id="a" cx=".32" cy=".3" r=".85"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><path d="M23 13Q29 8 37 11Q46 15 45 29Q43 45 33 52Q28 55 23 52Q18 55 13 52Q3 45 1 29Q0 15 9 11Q17 8 23 13z" fill="url(#a)"/><path d="M6 27Q6 18 12 15" fill="none" stroke="#fffb" stroke-width="2.8" stroke-linecap="round"/>` })}
  & .needle { height: 30px; }
  ${book('#4a2c14', `border-radius: 2px; background: linear-gradient(#fff8e8 0 0) 50% 50% / calc(100% - 32px) 32px no-repeat, radial-gradient(circle 1.7px at 7px 7px, #6b4a2c 90%, #0000) 0 0 / 100% 16px, radial-gradient(circle 1.7px at calc(100% - 7px) 7px, #6b4a2c 90%, #0000) 0 0 / 100% 16px, linear-gradient(90deg, #c4945a 13px, #0000 13px calc(100% - 13px), #c4945a 0), repeating-linear-gradient(#e9c894 0 14px, #8a6238 14px 16px); padding: 0 21px;`)}`,
}))
