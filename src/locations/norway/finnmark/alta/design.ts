import { defineDesign } from '@/core/types'
import { book, buttons, noise, svg } from '@/ui/patterns'

// The rock carvings of Alta: reindeer, boats and bears, in red on slate.
const deer = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path d="M-12 0Q0 -5 11 -2L17 -9L21 -7M-11 0L-12 11M-6 1L-6 11M6 1L6 11M10 0L12 11M16 -9Q9 -14 11 -21M17 -9Q19 -15 17 -22M12 -15L7 -17M18 -15L23 -19" fill="none"/></g>`
export default defineDesign(() => ({
  about: 'The rock carvings of Alta: reindeer, a bear and people in a boat, in the red paint that many of them were given in our own time. The oldest are about 7,000 years old. The buttons are pieces of the same grey rock.',
  band: svg(300, 72, `${noise(300, 72, '#a9b3b6', '#6d787d', '.02 .09', 4, 2.4, -1)}<g stroke="#a02c14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${deer(30, 38)}${deer(74, 46, 0.8)}<path d="M104 46Q128 56 154 46L160 36M104 46L98 40M116 47V38M128 49V39M140 48V38" fill="none"/><path d="M116 34h.1M128 35h.1M140 34h.1" stroke-width="5"/><path d="M186 58Q184 44 196 40T222 42Q228 44 230 50M192 46V60M200 50V60M216 50V60M223 48V60" fill="none"/>${deer(268, 36, -1)}<path d="M170 14L178 24M178 12L172 26M62 14Q70 8 78 14T94 14M240 14V26M236 18H244" fill="none" stroke-width="2.4"/></g>`),
  paper: 'linear-gradient(#f9fafa, #eceff0)',
  pen: '#44525a',
  accent: '#a02c14',
  stamp: '#5b6d76',
  blank: `<path d="M7 34q-3-12 8-19t20 0q9 6 6 17-2 8-17 8T7 34zM14 22l4 2M30 17l-3 3M33 31l-4-1"/>`,
  north: '#c23a1c',
  south: '#3d4a51',
  css: `
  ${buttons(46, 48, 0, (i) => { const p = ['M4 9L20 2L40 5L45 26L38 45L12 46L2 31z', 'M7 4L34 2L44 13L43 38L28 46L6 43L2 20z', 'M2 15L14 3L36 3L45 18L41 41L20 46L4 38z', 'M5 6L27 3L43 9L44 34L33 46L9 44L3 27z'][i]; return `<defs><clipPath id="c"><path d="${p}"/></clipPath></defs><path d="${p}" transform="translate(0 2)" fill="#59656b"/><g clip-path="url(#c)">${noise(46, 48, '#c6cdce', '#8b979b', '.03 .14', i + 2, 2.4, -1)}</g><path d="${p}" fill="none" stroke="#eef2f2" stroke-width="1.4"/>` })}
  & .round { color: #982710; } & .needle { height: 31px; }
  ${book('#7f210e', `background: ${svg(220, 46, noise(220, 46, '#c6cdce', '#8b979b', '.015 .12', 9, 2.4, -1))} 0 0 / 220px 100%; clip-path: polygon(0 12%, 4% 0, 60% 4%, 97% 0, 100% 40%, 98% 96%, 40% 100%, 2% 95%);`)}`,
}))
