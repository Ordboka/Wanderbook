import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// Cows with bells and no hurry, and stave churches with dragons.
const cow = (x: number, s: number) => `<g transform="translate(${x} 60) scale(${s} ${Math.abs(s)})"><path d="M-14 -14H9Q13 -20 19 -18L21 -11Q17 -7 13 -8L10 -4V2H7V-3H-8V2H-11V-4Q-15 -6 -14 -14z" fill="#fff"/><path d="M-10 -14h9q-1 6 -5 6t-4 -6zM3 -14h5l-1 5q-4 0 -4 -5zM15 -19l5 2l-1 4z" fill="#3a2a22"/><path d="M14 -19l-1 -4M18 -19l1 -4" stroke="#d9c9a0" stroke-width="1.5"/><path d="M11 -9h4l1.5 4h-7z" fill="#d6a53a"/></g>`
export default defineDesign(() => ({
  about: 'Cows in the summer pasture and a stave church with dragons on the roof. The buttons are cowbells. You hear where the cow is before you see her, and so do the other cows.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#d8e6e4"/><path d="M0 44Q40 22 90 34T190 26T290 44V72H0z" fill="#9db7a8"/><path d="M0 72V58Q70 46 145 56T290 58V72z" fill="#7fa04e"/><g fill="#4a2c1a" stroke="#4a2c1a" stroke-linejoin="round"><path d="M126 60V48H170V60z"/><path d="M118 50L132 38H164L178 50z"/><path d="M134 38V33H162V38z"/><path d="M128 34L140 23H156L168 34z"/><path d="M142 24L148 8L154 24z"/><path d="M148 9V2M118 50q-5 -1 -5 -6q3 3 6 2M178 50q5 -1 5 -6q-3 3 -6 2M128 34q-5 -1 -5 -6q3 3 6 2M168 34q5 -1 5 -6q-3 3 -6 2" stroke-width="1.6" fill="none"/></g><path d="M124 47H172M131 42H165M134 31H162M138 27H158" stroke="#8a5a36" stroke-width="1.2" stroke-dasharray="3 2"/><path d="M144 60V52a4 4 0 0 1 8 0V60z" fill="#1f120a"/>${cow(40, 1)}${cow(88, 0.8)}${cow(222, -1)}${cow(264, -0.75)}<path d="M66 60V40M194 60V38" stroke="#f3f1ea" stroke-width="2.6"/><circle cx="66" cy="35" r="10" fill="#6d9a48"/><circle cx="194" cy="33" r="11" fill="#6d9a48"/>`),
  paper: '#fdfaf0',
  pen: '#4a2c1a',
  accent: '#8c4a10',
  stamp: '#5f8038',
  blank: `<path d="M14 18h20l3 20H11zM18 18v-5h12v5M20 13V9h8v4"/><circle cx="24" cy="40" r="2.5"/>`,
  face: 'Almendra',
  north: '#c4262e',
  south: '#fff6da',
  css: `
  ${buttons(46, 54, 13, () => `<defs><linearGradient id="b"><stop stop-color="#b57d20"/><stop offset=".35" stop-color="#ffe59a"/><stop offset=".7" stop-color="#d9a53a"/><stop offset="1" stop-color="#8f5c12"/></linearGradient></defs><path d="M15 13V6Q15 2 19 2H27Q31 2 31 6V13" fill="none" stroke="#7a4a1c" stroke-width="4"/><circle cx="23" cy="49" r="4.5" fill="#7a4a1c"/><path d="M12 11H34Q37 11 38 15L44 45Q45 49 41 49H5Q1 49 2 45L8 15Q9 11 12 11z" fill="url(#b)" stroke="#8a5a14"/><path d="M2.5 44.5H43.5" stroke="#8a5a1490" stroke-width="1.6"/>`)}
  & .round { color: #40240c; } & .needle { height: 29px; }
  ${book('#fff3d6', `border-radius: 6px; background: repeating-linear-gradient(90deg, #f0d79a 0 5px, #0000 5px 9px) 50% 5px / calc(100% - 12px) 1.5px no-repeat, repeating-linear-gradient(90deg, #f0d79a 0 5px, #0000 5px 9px) 50% calc(100% - 5px) / calc(100% - 12px) 1.5px no-repeat, linear-gradient(#80502a, #5a3216); box-shadow: inset 0 0 0 1px #40220e;`)}`,
}))
