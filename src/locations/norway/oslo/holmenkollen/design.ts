import { defineDesign } from '@/core/types'
import { book, buttons, spruce, svg, times } from '@/ui/patterns'

// The ski jump, and the number every skier wears.
export default defineDesign(() => ({
  about: 'The ski jump at Holmenkollen, and somebody who has just left it. The buttons are the bibs with a number that the jumpers wear on their chest.',
  band: svg(290, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#8fbbe0"/><stop offset="1" stop-color="#e9f3fa"/></linearGradient></defs><rect width="290" height="72" fill="url(#s)"/><path d="M0 58Q60 36 130 46T290 58V72H0z" fill="#d3e4ef"/>${times(11, (i) => (i > 2 && i < 8 ? '' : spruce(i * 27 + 8, 66, 34 + ((i * 7) % 4) * 5, i % 2 ? '#2b5a47' : '#3b6e56')))}<path d="M92 2H108L112 8Q122 34 150 40L148 45Q116 40 104 12L100 60H94z" fill="#9aabba"/><path d="M90 0H112V8H90z" fill="#c9d5df"/><path d="M93 2h16v3h-16z" fill="#34526b"/><path d="M112 8Q122 34 150 40" fill="none" stroke="#fff" stroke-width="3"/><path d="M150 48Q186 52 206 72H120Q140 60 150 48z" fill="#fff"/><g transform="translate(182 27) rotate(18)"><path d="M-13 5L16 0" stroke="#d23c2a" stroke-width="2.4" stroke-linecap="round"/><path d="M-4 3L6 -8" stroke="#1c3f7a" stroke-width="4" stroke-linecap="round"/><circle cx="9" cy="-10" r="3" fill="#ffd34d"/></g><path d="M0 72V64Q70 58 140 66T290 64V72z" fill="#fff"/>${times(16, (i) => `<circle cx="${(i * 83) % 288}" cy="${(i * 17) % 52}" r="1.5" fill="#fff"/>`)}`),
  paper: 'linear-gradient(#fff, #f0f6fb)',
  pen: '#1c3f7a',
  accent: '#b3231b',
  stamp: '#1c3f7a',
  blank: `<path d="M17 44V8q0-4 3-4t3 4v36zM26 44V8q0-4 3-4t3 4v36zM17 27h6M26 27h6"/>`,
  face: 'Barlow',
  size: '22px',
  north: '#c4262e',
  south: '#1c3f7a',
  css: `
  ${buttons(46, 54, 13, (i) => { const c = ['#c4262e', '#1c3f7a', '#c4262e', '#1c3f7a'][i]; return `<path d="M10 1H17Q23 12 29 1H36V9Q37 15 44 17V49Q44 53 40 53H6Q2 53 2 49V17Q9 15 10 9z" fill="#fff" stroke="#c3ced8"/><path d="M10 1H17Q23 12 29 1H36V9Q36.5 13 40 15.5H6Q9.5 13 10 9z" fill="${c}"/><path d="M2 48H44V49Q44 53 40 53H6Q2 53 2 49z" fill="${c}"/><circle cx="5.5" cy="20" r="1" fill="#93a3b1"/><circle cx="40.5" cy="20" r="1" fill="#93a3b1"/>` })}
  & .round { color: #1b2d45; } & .needle { height: 28px; }
  ${book('#1b2d45', `border-radius: 4px; background: repeating-conic-gradient(#1b2d45 0 25%, #fff 0 50%) 0 0 / 8px 8px repeat-x, repeating-conic-gradient(#1b2d45 0 25%, #fff 0 50%) 0 100% / 8px 8px repeat-x, #fff; box-shadow: inset 4px 0 0 #c4262e, inset -4px 0 0 #c4262e;`)}`,
}))
