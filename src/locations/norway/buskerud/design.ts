import { defineDesign } from '@/core/types'
import { book, buttons, spruce, svg, times } from '@/ui/patterns'

// The deep forest of the fairy-tale collectors: a dark pond, and hills that turn out to have eyes.
const troll = (x: number, s: number) => `<g transform="translate(${x} 60) scale(${s} 1)"><path d="M-24 2Q-26 -22 -10 -31Q4 -37 14 -26Q17 -22 16 -19Q27 -18 27 -13Q26 -9 15 -11Q17 -4 22 2z" fill="#0b1512"/><circle cx="11" cy="-22" r="2.2" fill="#ffd95a"/></g>`
export default defineDesign(() => ({
  about: 'The deep forest of the fairy tales. Look at the hills on both sides of the pond: they have eyes. The buttons are trolls with trees growing on their heads.',
  band: svg(300, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#173040"/><stop offset="1" stop-color="#6d8f86"/></linearGradient></defs><rect width="300" height="72" fill="url(#s)"/><circle cx="150" cy="19" r="10" fill="#fdf3cf"/><circle cx="150" cy="19" r="16" fill="#fdf3cf22"/>${times(30, (i) => spruce(i * 10 + 5, 61, 26 + ((i * 7) % 5) * 4, '#2c4f4a'))}${times(13, (i) => (i > 4 && i < 8 ? '' : spruce(i * 25, 62, 40 + ((i * 3) % 4) * 6, '#13241f')))}<rect y="60" width="300" height="12" fill="#0f2229"/><path d="M118 65h64M128 69h40" stroke="#fdf3cf90" stroke-width="1.6"/>${troll(82, 1)}${spruce(72, 32, 17, '#0b1512')}${spruce(82, 29, 20, '#0b1512')}${troll(222, -1)}${spruce(231, 32, 20, '#0b1512')}${spruce(220, 29, 15, '#0b1512')}<path d="M20 67h14M250 67h18" stroke="#6d8f8690" stroke-width="2"/>`),
  paper: '#f8f7ea',
  pen: '#2b4b36',
  accent: '#8a4f0f',
  stamp: '#3f6b4f',
  blank: `<path d="M8 40V20M40 40V20M6 24h36M6 33h36M12 40V16M36 40V16M18 38V14M24 38V13M30 38V14"/>`,
  face: 'IM Fell English',
  weight: 400,
  size: '25px',
  north: '#ffd95a',
  south: '#f6f3df',
  css: `
  ${buttons(46, 54, 19, (i) => `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#6f9a48"/><stop offset=".5" stop-color="${['#3f6b3c', '#4b6a38', '#35624a', '#50683a'][i]}"/><stop offset="1" stop-color="#25412f"/></linearGradient></defs>${spruce(12 + i, 20, 15, '#1d3a2a')}${spruce(34 - i, 20, 16, '#1d3a2a')}${spruce(23, 16, 16, '#25482f')}<path d="M3 47Q-1 30 8 20Q14 13 23 13T38 20Q47 30 43 47Q40 54 23 54T3 47z" fill="url(#g)"/><circle cx="16" cy="23" r="3.4" fill="#ffe27a"/><circle cx="30" cy="23" r="3.4" fill="#ffe27a"/><circle cx="${[17, 15, 16, 17.2][i]}" cy="23.5" r="1.5"/><circle cx="${[31, 29, 30, 31.2][i]}" cy="23.5" r="1.5"/>`)}
  & .round { color: #fbf8e6; } & .needle { height: 26px; width: 11px; }
  ${book('#fbf8e6', `border-radius: 14px 20px 12px 16px; background: ${svg(60, 14, '<path d="M0 0H60V6Q56 12 51 6Q47 3 43 8Q38 13 34 6Q29 4 26 8Q21 14 17 7Q12 3 9 7Q4 12 0 6z" fill="#6f9a48"/>')} 0 0 / 60px 12px repeat-x, repeating-linear-gradient(3deg, #0000 0 5px, #0003 5px 6.5px), #4d3a29; box-shadow: inset 0 -5px 7px #0006;`)}`,
}))
