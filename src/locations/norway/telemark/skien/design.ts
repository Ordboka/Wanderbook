import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Ibsen’s town: a small theatre for every button, and a ticket.
export default defineDesign(() => ({
  about: 'Henrik Ibsen, who wrote plays that are on stage all over the world, was born in Skien. So this is a curtain, the buttons are small theatres, and the Wanderbook is a ticket.',
  band: svg(240, 72, `<defs><linearGradient id="v" x2="1"><stop stop-color="#6d0f18"/><stop offset=".45" stop-color="#c42a35"/><stop offset=".7" stop-color="#a11a26"/><stop offset="1" stop-color="#6d0f18"/></linearGradient></defs>${times(12, (i) => `<rect x="${i * 20}" width="20.5" height="72" fill="url(#v)"/>`)}<path d="M0 66H240V69H0z" fill="#e0ac3a"/><path d="${times(60, (i) => `M${i * 4 + 2} 68V72`)}" stroke="#e0ac3a" stroke-width="2.4"/>${times(4, (i) => `<path d="M${i * 60} 0H${i * 60 + 60}V6Q${i * 60 + 30} 34 ${i * 60} 6z" fill="#8a1420"/><path d="M${i * 60} 7Q${i * 60 + 30} 35 ${i * 60 + 60} 7" fill="none" stroke="#e0ac3a" stroke-width="3"/><path d="M${i * 60 + 12} 0Q${i * 60 + 18} 12 ${i * 60 + 30} 16M${i * 60 + 48} 0Q${i * 60 + 42} 12 ${i * 60 + 30} 16" fill="none" stroke="#5c0a12" stroke-width="1.5"/><path d="M${i * 60} 6v9" stroke="#f0c960" stroke-width="4" stroke-linecap="round"/>`)}<path d="M240 6v9" stroke="#f0c960" stroke-width="4" stroke-linecap="round"/>`),
  paper: '#fdf9ee',
  pen: '#7d141f',
  accent: '#8c5a0c',
  stamp: '#7d141f',
  blank: `<ellipse cx="24" cy="30" rx="18" ry="8"/><ellipse cx="24" cy="29" rx="11" ry="4.5"/>`,
  face: 'IM Fell English',
  weight: 400,
  size: '25px',
  north: '#ffd97a',
  south: '#fff',
  css: `
  ${buttons(46, 52, 9, () => `<defs><radialGradient id="s" cy=".75"><stop stop-color="#7a3a4a"/><stop offset="1" stop-color="#260a14"/></radialGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#ffe7a0"/><stop offset="1" stop-color="#c08a22"/></linearGradient></defs><path d="M4 12H42V48H4z" fill="url(#s)"/><path d="M4 12H12Q12 30 5 46L4 48zM42 12H34Q34 30 41 46L42 48z" fill="#b8222e"/><path d="M7 14Q8 30 5 42M39 14Q38 30 41 42" stroke="#7d0f1a" stroke-width="1.4" fill="none"/><path d="M3 11H43V15Q38 21 33 15Q28 21 23 15Q18 21 13 15Q8 21 3 15z" fill="#c42a35" stroke="#e0ac3a" stroke-width="1.2"/><path d="M1 12Q3 7 12 7Q17 0 23 0T34 7Q43 7 45 12z" fill="url(#g)"/><circle cx="23" cy="6" r="2.4" fill="#a11a26"/><path d="M1 12H4.5V48H1zM41.5 12H45V48H41.5z" fill="url(#g)"/><path d="M0 47H46V52H0z" fill="url(#g)"/>`)}
  & .needle { height: 27px; width: 11px; }
  ${book('#6d0f18', `padding: 0 22px; background: linear-gradient(90deg, #0000 13px, #a11a2688 13px 14px, #0000 14px calc(100% - 14px), #a11a2688 0 calc(100% - 13px), #0000 0), linear-gradient(#a11a26 0 0) 50% 4px / calc(100% - 14px) 1.5px no-repeat, linear-gradient(#a11a26 0 0) 50% calc(100% - 4px) / calc(100% - 14px) 1.5px no-repeat, #fbf0d2; mask: radial-gradient(circle 4px at 0 50%, #0000 95%, #000) 0 0 / 51% 11.5px repeat-y, radial-gradient(circle 4px at 100% 50%, #0000 95%, #000) 100% 0 / 51% 11.5px repeat-y;`)}`,
}))
