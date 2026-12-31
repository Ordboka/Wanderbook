import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The Atlantic Road, hopping from islet to islet.
export default defineDesign(() => ({
  about: 'The Atlantic Road, which hops from islet to islet on eight bridges. The buttons are the islets, and the Wanderbook is a piece of the road.',
  band: svg(300, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#8fb9c9"/><stop offset="1" stop-color="#f1ead6"/></linearGradient></defs><rect width="300" height="72" fill="url(#s)"/><path d="M0 44L24 28L40 38L66 22L90 40L120 30L150 42L186 24L214 38L246 26L276 40L300 44V50H0z" fill="#7d9aa8"/><rect y="46" width="300" height="26" fill="#1f6c84"/>${times(14, (i) => `<path d="M${(i * 47) % 290} ${51 + ((i * 5) % 18)}q5 -4 10 0" fill="none" stroke="#a9d8e0" stroke-width="1.6"/>`)}${[[0, 34], [118, 40], [214, 36], [300, 34]].map(([x, r]) => `<path d="M${x - r} 62Q${x - r * 0.7} 46 ${x} 44T${x + r} 62z" fill="#6d695f"/><path d="M${x - r * 0.72} 51Q${x} 40 ${x + r * 0.72} 51Q${x} 46 ${x - r * 0.72} 51z" fill="#86a04e"/><path d="M${x - r - 3} 63q6 -5 12 0t12 0t12 0t12 0t12 0t12 0" fill="none" stroke="#fff" stroke-width="2.4"/>`).join('')}<path d="M0 45H22C48 45 52 12 74 14S94 44 122 44S150 34 168 34S196 45 222 44S262 30 276 38S290 45 300 45" fill="none" stroke="#353c42" stroke-width="5.5"/><path d="M0 45H22C48 45 52 12 74 14S94 44 122 44S150 34 168 34S196 45 222 44S262 30 276 38S290 45 300 45" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="4 3"/><path d="M66 18V62M82 20V60M160 36V60M178 36V60M262 36V60" stroke="#8f979b" stroke-width="3"/><path d="M160 30v-4l4 -4h8l4 4h4v5h-20z" fill="#d23c2a"/>`),
  paper: 'linear-gradient(#fdfcf6, #f1f7f7)',
  pen: '#1d5268',
  accent: '#a3441c',
  stamp: '#1f6c84',
  blank: `<path d="M4 36h8Q24 6 36 36h8M4 41h9Q24 13 35 41h9M10 36v8M38 36v8M4 46h40"/>`,
  north: '#ffb04d',
  south: '#fff',
  css: `
  ${buttons(46, 50, 0, (i) => `<defs><linearGradient id="r" x2="1" y2="1"><stop stop-color="#8f8a7c"/><stop offset="1" stop-color="#4c4a45"/></linearGradient></defs><path d="${['M2 42Q2 22 12 12Q22 2 33 8Q45 16 44 42z', 'M2 42Q0 26 9 17Q14 5 26 6Q40 8 43 22Q46 34 44 42z', 'M2 42Q1 20 11 11Q23 1 36 11Q45 20 44 42z', 'M2 42Q3 16 16 9Q30 2 38 14Q46 26 44 42z'][i]}" fill="url(#r)"/><path d="M8 17Q13 5 25 5T40 18Q33 9 26 11T8 17z" fill="#8fae52"/><path d="M0 41q4 -5 7.7 0t7.7 0t7.7 0t7.7 0t7.7 0t7.5 0V45Q42 50 23 50T0 45z" fill="#2584a0"/><path d="M0 41q4 -5 7.7 0t7.7 0t7.7 0t7.7 0t7.7 0t7.5 0" fill="none" stroke="#fff" stroke-width="2.6"/>`)}
  & .needle { height: 29px; }
  ${book('#fff', `border-radius: 50% 50% 4px 4px / 11px 11px 4px 4px; background: repeating-linear-gradient(90deg, #fff 0 9px, #0000 9px 16px) 0 calc(100% - 6px) / 100% 1.5px no-repeat, linear-gradient(#0000 calc(100% - 3px), #9aa2a6 0), #3a4249; box-shadow: inset 0 2.5px 0 #c9d0d2;`)}`,
}))
