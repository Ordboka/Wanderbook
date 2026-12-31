import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The view from the hill, as Munch painted it, in a golden frame.
export default defineDesign(() => ({
  about: 'The view from Ekeberg on the evening when Edvard Munch saw the sky turn red as blood. It became The Scream. The buttons are small paintings in golden frames.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#e8672a"/>${times(7, (i) => `<path d="M0 ${4 + i * 6}Q36 ${-6 + i * 6} 72 ${5 + i * 6}T145 ${4 + i * 6}T218 ${5 + i * 6}T290 ${4 + i * 6}" fill="none" stroke="${['#f7b23c', '#c93a22', '#ffd36a', '#d84d22', '#f39a34', '#b52f22', '#f7c25a'][i]}" stroke-width="4"/>`)}<path d="M0 50Q40 38 84 44T160 38Q190 34 214 44T290 50V72H0z" fill="#23406b"/><path d="M0 58Q50 46 100 54T200 50T290 58M150 48Q178 40 204 48Q178 58 150 48" fill="none" stroke="#5f8fb0" stroke-width="3"/><path d="M0 72L290 66V72z" fill="#6b3a20"/><path d="M0 56L290 50M0 64L290 58" stroke="#8a4a26" stroke-width="3.4"/><path d="${times(6, (i) => `M${20 + i * 50} ${55 - i}V72`)}" stroke="#6b3a20" stroke-width="3"/><g transform="translate(94 0)"><path d="M-7 72Q-9 52 0 49Q9 52 7 72z" fill="#1c2233"/><ellipse cx="0" cy="42" rx="5.5" ry="7.5" fill="#f0d9a8"/><path d="M-6 52L-5 41M6 52L5 41" stroke="#f0d9a8" stroke-width="2.6" stroke-linecap="round"/><circle cx="-2" cy="40" r="1.1"/><circle cx="2" cy="40" r="1.1"/><ellipse cx="0" cy="45.5" rx="1.3" ry="2.2"/></g><path d="M210 57V46M222 57V46" stroke="#1c2233" stroke-width="4" stroke-linecap="round"/>`),
  paper: '#fffaf0',
  pen: '#23406b',
  accent: '#a83a16',
  stamp: '#23406b',
  blank: `<path d="M13 40L24 6l11 34M17 32h14"/><rect x="12" y="14" width="24" height="17"/>`,
  north: '#c4261a',
  south: '#1d2742',
  css: `
  ${buttons(46, 46, 0, (i) => `<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#ffe9a8"/><stop offset=".5" stop-color="#c8932f"/><stop offset="1" stop-color="#8a5a14"/></linearGradient><clipPath id="c"><path d="M7 7H39V39H7z"/></clipPath></defs><path d="M3 0H43Q43 3 46 3V43Q43 43 43 46H3Q3 43 0 43V3Q3 3 3 0z" fill="url(#g)"/><g clip-path="url(#c)"><rect width="46" height="46" fill="#ffc45e"/>${times(5, (k) => `<path d="M0 ${9 + k * 6}Q12 ${1 + k * 6 + i} 23 ${9 + k * 6}T46 ${9 + k * 6}" fill="none" stroke="${['#f79a3c', '#ffdf96', '#f28a34', '#ffd07a', '#f79a3c'][k]}" stroke-width="3"/>`)}<path d="M7 36Q22 31 39 36V39H7z" fill="#3f6a94"/></g><path d="M7 7H39V39H7z" fill="none" stroke="#7a4d10" stroke-width="1.6"/><path d="M3.5 3.5h.1M42.5 3.5h.1M3.5 42.5h.1M42.5 42.5h.1M23 3.5h.1M23 42.5h.1M3.5 23h.1M42.5 23h.1" stroke="#fff3c8" stroke-width="3" stroke-linecap="round"/>`)}
  & .round { color: #1d2742; } & .needle { height: 29px; }
  ${book('#1d2742', `border: 6px solid; border-image: linear-gradient(135deg, #ffe9a8, #c8932f 50%, #8a5a14) 1; background: #fff6e2; box-shadow: inset 0 0 0 1.5px #7a4d10;`)}`,
}))
