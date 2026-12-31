import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The king crab, which walked in from Russia without a visa.
const crab = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})" stroke-linecap="round" stroke-linejoin="round"><path d="M-10 -3L-24 -12L-32 2M-11 1L-26 -2L-33 13M-10 5L-22 8L-27 18M10 -3L24 -12L32 2M11 1L26 -2L33 13M10 5L22 8L27 18" fill="none" stroke="#c23a26" stroke-width="3.6"/><path d="M-13 0L-12 -6L-8 -7L-7 -12L-2 -10L0 -14L2 -10L7 -12L8 -7L12 -6L13 0L9 9L0 11L-9 9z" fill="#e0523a" stroke="#8f1f14" stroke-width="1.2"/><circle cx="-3.5" cy="5" r="1.5" fill="#1b1010"/><circle cx="3.5" cy="5" r="1.5" fill="#1b1010"/></g>`
export default defineDesign(() => ({
  about: 'Red king crabs. Soviet scientists moved them from the Pacific to the sea near Murmansk in the 1960s, and they walked on to Norway by themselves. The buttons have claws, so mind your fingers.',
  band: svg(270, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#2f7f95"/><stop offset="1" stop-color="#0c2f45"/></linearGradient></defs><rect width="270" height="72" fill="url(#s)"/><path d="M0 0H270V9L258 13L240 8L222 14L196 9L170 15L150 9L128 13L104 8L82 14L58 9L36 15L16 9L0 9z" fill="#eaf7fa"/><path d="M0 9L16 9L36 15L58 9L82 14L104 8L128 13L150 9L170 15L196 9L222 14L240 8L258 13L270 9" fill="none" stroke="#9fd6e2" stroke-width="2"/><path d="M0 72V64Q34 58 68 64T135 64T202 64T270 64V72z" fill="#3d5a5f"/>${crab(44, 44, 1)}${crab(134, 48, 0.78)}${crab(216, 42, 1.08)}${times(12, (i) => `<circle cx="${(i * 67 + 90) % 268}" cy="${24 + ((i * 11) % 34)}" r="1.5" fill="#d7f1f6" opacity=".7"/>`)}`),
  paper: 'linear-gradient(#fbfdfd, #eaf3f6)',
  pen: '#17506a',
  accent: '#b02a1a',
  stamp: '#2f7f95',
  blank: `<path d="M12 14h24v26H12zM12 20h24M12 34h24M17 14v26M31 14v26M24 14V5M20 8l4-3 4 3"/>`,
  north: '#ffd97a',
  south: '#fff',
  css: `
  ${buttons(46, 50, 4, () => `<g fill="none" stroke="#b5301f" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 38L3 41L2 48M14 42L10 48M37 38L43 41L44 48M32 42L36 48M8 18L3 12M38 18L43 12"/></g><path d="M1 12Q0 2 8 1L7 7L12 4Q13 13 6 14zM45 12Q46 2 38 1L39 7L34 4Q33 13 40 14z" fill="#d8452e"/><defs><radialGradient id="c" cx=".4" cy=".3"><stop stop-color="#e65a40"/><stop offset="1" stop-color="#a02418"/></radialGradient></defs><path d="M23 4L26.5 9L32 7L33.5 12L39 13L38.5 18.5L43 22L40.5 27L43 32L38 35L37 41L31 41.5L27.5 46L23 43.5L18.5 46L15 41.5L9 41L8 35L3 32L5.5 27L3 22L7.5 18.5L7 13L12.5 12L14 7L19.5 9z" fill="url(#c)" stroke="#7d170f" stroke-width="1"/>`)}
  & .needle { height: 29px; }
  ${book('#fff', `background: ${svg(18, 46, '<path d="M0 46V6L4.5 7L9 0L13.5 7L18 6V46z" fill="#c23a26"/><path d="M9 11h.1M0 15h.1M18 15h.1" stroke="#f08a70" stroke-width="3" stroke-linecap="round"/><path d="M0 43H18" stroke="#8f1f14" stroke-width="6"/>')} 0 0 / auto 100% round; padding-top: 5px;`)}`,
}))
